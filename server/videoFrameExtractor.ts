import { spawn } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';
import { ObjectStorageService } from './objectStorage';

interface FrameExtractionOptions {
  videoPath: string;
  outputDir?: string;
  frameRate?: number; // frames per second (e.g., 0.5 = 1 frame every 2 seconds)
  maxFrames?: number;
  startTime?: number; // start extraction from this time in seconds
  endTime?: number; // end extraction at this time in seconds
  quality?: number; // 1-31, lower is better quality (default: 2)
  width?: number;
  height?: number;
}

interface ExtractedFrame {
  timestamp: number;
  base64Image: string;
  filename: string;
  filepath: string;
}

export class VideoFrameExtractor {
  private objectStorage: ObjectStorageService;

  constructor() {
    this.objectStorage = new ObjectStorageService();
  }

  /**
   * Extract frames from a video file using FFmpeg
   */
  async extractFrames(options: FrameExtractionOptions): Promise<ExtractedFrame[]> {
    const {
      videoPath,
      outputDir = '/tmp/video_frames',
      frameRate = 0.5, // 1 frame every 2 seconds by default
      maxFrames = 50,
      startTime = 0,
      endTime,
      quality = 2,
      width = 640,
      height = 360
    } = options;

    // Ensure output directory exists
    await fs.mkdir(outputDir, { recursive: true });

    // Get video duration first
    const duration = await this.getVideoDuration(videoPath);
    const actualEndTime = endTime || duration;
    const extractionDuration = actualEndTime - startTime;
    
    // Calculate frame interval to not exceed maxFrames
    const interval = Math.max(1 / frameRate, extractionDuration / maxFrames);
    const actualFrameRate = 1 / interval;

    console.log(`Extracting frames: duration=${duration}s, interval=${interval}s, rate=${actualFrameRate}fps`);

    // Generate unique output pattern
    const timestamp = Date.now();
    const outputPattern = path.join(outputDir, `frame_${timestamp}_%04d.jpg`);

    return new Promise((resolve, reject) => {
      const args = [
        '-i', videoPath,
        '-ss', startTime.toString(), // Start time
        '-t', extractionDuration.toString(), // Duration
        '-vf', `fps=${actualFrameRate},scale=${width}:${height}`,
        '-q:v', quality.toString(),
        '-frames:v', maxFrames.toString(),
        '-y', // Overwrite output files
        outputPattern
      ];

      console.log('FFmpeg command:', 'ffmpeg', args.join(' '));

      const ffmpeg = spawn('ffmpeg', args);
      let stderr = '';

      ffmpeg.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      ffmpeg.on('close', async (code) => {
        if (code !== 0) {
          console.error('FFmpeg error:', stderr);
          return reject(new Error(`FFmpeg exited with code ${code}: ${stderr}`));
        }

        try {
          // Read extracted frame files
          const files = await fs.readdir(outputDir);
          const frameFiles = files
            .filter(file => file.startsWith(`frame_${timestamp}_`))
            .sort();

          const extractedFrames: ExtractedFrame[] = [];

          for (let i = 0; i < frameFiles.length; i++) {
            const filename = frameFiles[i];
            const filepath = path.join(outputDir, filename);
            const frameTimestamp = startTime + (i * interval);

            try {
              const imageBuffer = await fs.readFile(filepath);
              const base64Image = imageBuffer.toString('base64');

              extractedFrames.push({
                timestamp: Math.round(frameTimestamp * 100) / 100, // Round to 2 decimal places
                base64Image,
                filename,
                filepath
              });
            } catch (fileError) {
              console.warn(`Failed to read frame file ${filename}:`, fileError);
            }
          }

          console.log(`Successfully extracted ${extractedFrames.length} frames`);
          resolve(extractedFrames);
        } catch (error) {
          reject(new Error(`Failed to process extracted frames: ${error}`));
        }
      });

      ffmpeg.on('error', (error) => {
        reject(new Error(`Failed to spawn FFmpeg: ${error}`));
      });
    });
  }

  /**
   * Extract frames from a video stored in object storage
   */
  async extractFramesFromObjectStorage(
    objectPath: string,
    options: Omit<FrameExtractionOptions, 'videoPath'> = {}
  ): Promise<ExtractedFrame[]> {
    // Download video file temporarily
    const tempVideoPath = `/tmp/video_${Date.now()}.mp4`;
    
    try {
      // Get video file from object storage
      const objectFile = await this.objectStorage.getObjectEntityFile(objectPath);
      
      // Convert File to Buffer and save to temporary file
      let videoBuffer: Buffer;
      if (objectFile instanceof Buffer) {
        videoBuffer = objectFile;
      } else {
        // Handle File object from object storage - read as stream and convert to buffer
        const chunks: Buffer[] = [];
        const stream = (objectFile as any).createReadStream();
        
        for await (const chunk of stream) {
          chunks.push(chunk);
        }
        
        videoBuffer = Buffer.concat(chunks);
      }
      await fs.writeFile(tempVideoPath, videoBuffer);
      
      // Extract frames
      const frames = await this.extractFrames({
        ...options,
        videoPath: tempVideoPath
      });

      return frames;
    } finally {
      // Clean up temporary video file
      try {
        await fs.unlink(tempVideoPath);
      } catch (cleanupError) {
        console.warn('Failed to clean up temporary video file:', cleanupError);
      }
    }
  }

  /**
   * Extract a single frame at a specific timestamp
   */
  async extractSingleFrame(
    videoPath: string,
    timestamp: number,
    outputPath?: string
  ): Promise<{ base64Image: string; filepath: string }> {
    const outputDir = '/tmp/single_frames';
    const actualOutputPath = outputPath || path.join(outputDir, `frame_${timestamp}_${Date.now()}.jpg`);
    
    await fs.mkdir(path.dirname(actualOutputPath), { recursive: true });

    return new Promise((resolve, reject) => {
      const args = [
        '-i', videoPath,
        '-ss', timestamp.toString(),
        '-vframes', '1',
        '-q:v', '2',
        '-y',
        actualOutputPath
      ];

      const ffmpeg = spawn('ffmpeg', args);
      let stderr = '';

      ffmpeg.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      ffmpeg.on('close', async (code) => {
        if (code !== 0) {
          return reject(new Error(`FFmpeg exited with code ${code}: ${stderr}`));
        }

        try {
          const imageBuffer = await fs.readFile(actualOutputPath);
          const base64Image = imageBuffer.toString('base64');

          resolve({
            base64Image,
            filepath: actualOutputPath
          });
        } catch (error) {
          reject(new Error(`Failed to read extracted frame: ${error}`));
        }
      });

      ffmpeg.on('error', (error) => {
        reject(new Error(`Failed to spawn FFmpeg: ${error}`));
      });
    });
  }

  /**
   * Get video duration using FFmpeg
   */
  async getVideoDuration(videoPath: string): Promise<number> {
    return new Promise((resolve, reject) => {
      const args = [
        '-i', videoPath,
        '-f', 'null',
        '-'
      ];

      const ffmpeg = spawn('ffmpeg', args);
      let stderr = '';

      ffmpeg.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      ffmpeg.on('close', (code) => {
        // FFmpeg returns code 0 even for this probe command
        const durationMatch = stderr.match(/Duration: (\d{2}):(\d{2}):(\d{2})\.\d{2}/);
        
        if (durationMatch) {
          const hours = parseInt(durationMatch[1], 10);
          const minutes = parseInt(durationMatch[2], 10);
          const seconds = parseInt(durationMatch[3], 10);
          const totalSeconds = hours * 3600 + minutes * 60 + seconds;
          
          resolve(totalSeconds);
        } else {
          reject(new Error('Could not determine video duration'));
        }
      });

      ffmpeg.on('error', (error) => {
        reject(new Error(`Failed to spawn FFmpeg for duration check: ${error}`));
      });
    });
  }

  /**
   * Clean up extracted frame files
   */
  async cleanupFrames(frames: ExtractedFrame[]): Promise<void> {
    const deletePromises = frames.map(async (frame) => {
      try {
        await fs.unlink(frame.filepath);
      } catch (error) {
        console.warn(`Failed to delete frame file ${frame.filepath}:`, error);
      }
    });

    await Promise.all(deletePromises);
  }

  /**
   * Get video metadata using FFprobe
   */
  async getVideoMetadata(videoPath: string): Promise<{
    duration: number;
    width: number;
    height: number;
    fps: number;
    codec: string;
    bitrate?: number;
  }> {
    return new Promise((resolve, reject) => {
      const args = [
        '-v', 'quiet',
        '-print_format', 'json',
        '-show_format',
        '-show_streams',
        videoPath
      ];

      const ffprobe = spawn('ffprobe', args);
      let stdout = '';
      let stderr = '';

      ffprobe.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      ffprobe.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      ffprobe.on('close', (code) => {
        if (code !== 0) {
          return reject(new Error(`FFprobe exited with code ${code}: ${stderr}`));
        }

        try {
          const metadata = JSON.parse(stdout);
          const videoStream = metadata.streams.find((stream: any) => stream.codec_type === 'video');
          
          if (!videoStream) {
            return reject(new Error('No video stream found'));
          }

          const duration = parseFloat(metadata.format.duration || 0);
          const width = parseInt(videoStream.width || 0, 10);
          const height = parseInt(videoStream.height || 0, 10);
          
          // Parse frame rate
          const fpsString = videoStream.r_frame_rate || '25/1';
          const [numerator, denominator] = fpsString.split('/').map(Number);
          const fps = denominator ? numerator / denominator : numerator;

          resolve({
            duration,
            width,
            height,
            fps: Math.round(fps * 100) / 100,
            codec: videoStream.codec_name || 'unknown',
            bitrate: parseInt(metadata.format.bit_rate || 0, 10)
          });
        } catch (error) {
          reject(new Error(`Failed to parse video metadata: ${error}`));
        }
      });

      ffprobe.on('error', (error) => {
        reject(new Error(`Failed to spawn FFprobe: ${error}`));
      });
    });
  }
}

export default VideoFrameExtractor;