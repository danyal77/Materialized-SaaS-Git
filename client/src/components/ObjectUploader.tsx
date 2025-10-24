import { useState } from "react";
import type { ReactNode } from "react";
import Uppy from "@uppy/core";
import { DashboardModal } from "@uppy/react";
import "@uppy/core/dist/style.min.css";
import "@uppy/dashboard/dist/style.min.css";
import type { UploadResult } from "@uppy/core";
import { Button } from "@/components/ui/button";

interface ObjectUploaderProps {
  maxNumberOfFiles?: number;
  maxFileSize?: number;
  onComplete?: (
    result: UploadResult<Record<string, unknown>, Record<string, unknown>>
  ) => void;
  buttonClassName?: string;
  children: ReactNode;
}

/**
 * A file upload component that renders as a button and provides a modal interface for
 * file management with direct server upload.
 * 
 * Features:
 * - Renders as a customizable button that opens a file upload modal
 * - Provides a modal interface for:
 *   - File selection
 *   - File preview
 *   - Upload progress tracking
 *   - Upload status display
 * - Direct upload to server endpoint via multipart form data
 * 
 * The component uses Uppy under the hood for UI and custom fetch for upload functionality.
 * 
 * @param props - Component props
 * @param props.maxNumberOfFiles - Maximum number of files allowed to be uploaded (default: 1)
 * @param props.maxFileSize - Maximum file size in bytes (default: 10MB)
 * @param props.onComplete - Callback function called when upload is complete
 * @param props.buttonClassName - Optional CSS class name for the button
 * @param props.children - Content to be rendered inside the button
 */
export function ObjectUploader({
  maxNumberOfFiles = 1,
  maxFileSize = 10485760, // 10MB default
  onComplete,
  buttonClassName,
  children,
}: ObjectUploaderProps) {
  const [showModal, setShowModal] = useState(false);
  const [uppy] = useState(() => {
    try {
      const uppyInstance = new Uppy({
        restrictions: {
          maxNumberOfFiles,
          maxFileSize,
        },
        autoProceed: false,
      });

      // Custom uploader using fetch API for direct server upload
      uppyInstance.addUploader(async (fileIDs) => {
        console.log('🚀 Starting custom upload for files:', fileIDs);
        const results = [];

        for (const fileID of fileIDs) {
          const file = uppyInstance.getFile(fileID);
          if (!file) continue;

          try {
            // Update progress to show upload starting
            uppyInstance.emit('upload-progress', file, {
              uploadStarted: Date.now(),
              bytesUploaded: 0,
              bytesTotal: file.size || 0,
            });

            // Create form data
            const formData = new FormData();
            formData.append('file', file.data);

            // Upload to server
            const response = await fetch('/api/videos/upload', {
              method: 'POST',
              body: formData,
              credentials: 'include',
            });

            if (!response.ok) {
              throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
            }

            const result = await response.json();
            console.log('✅ Upload successful:', result);

            // Update progress to complete
            uppyInstance.emit('upload-progress', file, {
              uploadStarted: Date.now(),
              bytesUploaded: file.size || 0,
              bytesTotal: file.size || 0,
            });

            // Mark as successful
            results.push({
              ...file,
              uploadURL: result.objectPath,
              response: {
                status: 200,
                body: result,
              },
            });

          } catch (error) {
            console.error('❌ Upload failed for file:', file.name, error);
            const errorMessage = error instanceof Error ? error.message : 'Upload failed';
            uppyInstance.emit('upload-error', file, new Error(errorMessage));
            results.push({
              ...file,
              error: errorMessage,
            });
          }
        }

        return { successful: results.filter(r => !r.error), failed: results.filter(r => r.error) };
      });

      return uppyInstance;
    } catch (error) {
      console.error('❌ Error initializing Uppy:', error);
      throw error;
    }
  });

  // Handle upload completion
  uppy.on('complete', (result) => {
    console.log('📋 Upload complete:', result);
    onComplete?.(result);
  });

  const handleButtonClick = () => {
    try {
      console.log('🔘 Upload button clicked - opening modal, current showModal:', showModal);
      setShowModal(true);
      console.log('✅ setShowModal(true) called successfully');
    } catch (error) {
      console.error('❌ Error in button click handler:', error);
    }
  };

  console.log('🎯 ObjectUploader render - showModal:', showModal);

  return (
    <div>
      <Button 
        onClick={handleButtonClick} 
        className={buttonClassName}
        data-testid="button-upload-video"
      >
        {children}
      </Button>

      {console.log('🎬 Rendering DashboardModal with open:', showModal)}
      <DashboardModal
        uppy={uppy}
        open={showModal}
        onRequestClose={() => {
          console.log('🔴 Modal close requested');
          setShowModal(false);
        }}
        proudlyDisplayPoweredByUppy={false}
      />
    </div>
  );
}
