import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Palette, Upload, Eye, Settings, Type, Image, Mouse, 
  Play, ShoppingBag, Layout, CornerDownRight, Paintbrush,
  Monitor, Smartphone, Download, Save, RotateCcw, Copy
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

// Font options
const systemFonts = [
  'Arial', 'Helvetica', 'Times New Roman', 'Georgia', 'Verdana', 
  'Trebuchet MS', 'Impact', 'Comic Sans MS', 'Courier New'
];

const webFonts = [
  'Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Oswald',
  'Source Sans Pro', 'Raleway', 'Poppins', 'Nunito', 'Playfair Display'
];

// Carousel button text options
const carouselButtonTexts = [
  'BUY NOW', 'PRE ORDER', 'BOOK', 'LEARN MORE', 'SHOP NOW', 'ORDER NOW',
  'RESERVE', 'GET TICKETS', 'DISCOVER', 'EXPLORE', 'VIEW DETAILS', 'ADD TO CART'
];

// Carousel positions
const carouselPositions = [
  { id: 'top', label: 'Top of Screen', description: 'Fixed at top during playback' },
  { id: 'bottom', label: 'Bottom of Screen', description: 'Fixed at bottom during playback' },
  { id: 'left', label: 'Left Side', description: 'Fixed on left side during playback' },
  { id: 'right', label: 'Right Side', description: 'Fixed on right side during playback' },
  { id: 'end', label: 'End of Video', description: 'Shows only when video ends' },
  { id: 'overlay', label: 'Center Overlay', description: 'Appears over video center' }
];

export default function BrandKit() {
  // Video Player Settings
  const [playerBorderWidth, setPlayerBorderWidth] = useState([2]);
  const [playerBorderColor, setPlayerBorderColor] = useState('#404040');
  const [playerBackgroundColor, setPlayerBackgroundColor] = useState('#000000');
  const [playerCornerRadius, setPlayerCornerRadius] = useState([8]);

  // Typography Settings
  const [primaryFont, setPrimaryFont] = useState('Inter');
  const [secondaryFont, setSecondaryFont] = useState('Arial');
  const [customFont, setCustomFont] = useState('');
  const [fontSize, setFontSize] = useState([16]);
  const [fontWeight, setFontWeight] = useState('normal');

  // Logo & Assets
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPosition, setLogoPosition] = useState('top-left');
  const [logoSize, setLogoSize] = useState([100]);
  const [cursorFile, setCursorFile] = useState<File | null>(null);

  // Button Customization
  const [buttonPrimaryColor, setButtonPrimaryColor] = useState('#404040');
  const [buttonHoverColor, setButtonHoverColor] = useState('#303030');
  const [buttonTextColor, setButtonTextColor] = useState('#ffffff');
  const [buttonCornerRadius, setButtonCornerRadius] = useState([6]);
  const [buttonText, setButtonText] = useState('BUY NOW');

  // Product Carousel Settings
  const [carouselPosition, setCarouselPosition] = useState('bottom');
  const [carouselBackgroundColor, setCarouselBackgroundColor] = useState('#ffffff');
  const [carouselTransparent, setCarouselTransparent] = useState(false);
  const [carouselBorderWidth, setCarouselBorderWidth] = useState([1]);
  const [carouselBorderColor, setCarouselBorderColor] = useState('#e0e0e0');
  const [carouselBorderEnabled, setCarouselBorderEnabled] = useState(true);
  const [carouselCornerRadius, setCarouselCornerRadius] = useState([12]);
  const [carouselSize, setCarouselSize] = useState([300]);
  const [carouselConstant, setCarouselConstant] = useState(false);
  const [showThumbnails, setShowThumbnails] = useState(true);
  const [showPrices, setShowPrices] = useState(true);

  // Preview Settings
  const [previewDevice, setPreviewDevice] = useState('desktop');

  const handleFileUpload = (file: File, type: 'logo' | 'cursor') => {
    if (type === 'logo') {
      setLogoFile(file);
    } else {
      setCursorFile(file);
    }
  };

  const handleSaveBrandKit = () => {
    const brandConfig = {
      player: {
        borderWidth: playerBorderWidth[0],
        borderColor: playerBorderColor,
        backgroundColor: playerBackgroundColor,
        cornerRadius: playerCornerRadius[0]
      },
      typography: {
        primaryFont,
        secondaryFont,
        customFont,
        fontSize: fontSize[0],
        fontWeight
      },
      assets: {
        logo: logoFile,
        logoPosition,
        logoSize: logoSize[0],
        cursor: cursorFile
      },
      buttons: {
        primaryColor: buttonPrimaryColor,
        hoverColor: buttonHoverColor,
        textColor: buttonTextColor,
        cornerRadius: buttonCornerRadius[0],
        text: buttonText
      },
      carousel: {
        position: carouselPosition,
        backgroundColor: carouselTransparent ? 'transparent' : carouselBackgroundColor,
        borderEnabled: carouselBorderEnabled,
        borderWidth: carouselBorderWidth[0],
        borderColor: carouselBorderColor,
        cornerRadius: carouselCornerRadius[0],
        size: carouselSize[0],
        constant: carouselConstant,
        showThumbnails: showThumbnails,
        showPrices: showPrices
      }
    };
    
    console.log('Brand Kit Configuration:', brandConfig);
    alert('Brand Kit saved successfully! Your customizations will be applied to all video players.');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Palette className="w-8 h-8 text-[#404040]" />
                Brand Kit
              </h1>
              <p className="text-gray-600 mt-2">
                Customize your video player and product carousels with your brand colors, fonts, and styling.
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <Button variant="outline" data-testid="reset-brand-kit">
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset to Default
              </Button>
              <Button
                onClick={handleSaveBrandKit}
                className="bg-[#404040] hover:bg-[#303030] text-white"
                data-testid="save-brand-kit"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Brand Kit
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Configuration Panel */}
          <div className="xl:col-span-2">
            <Tabs defaultValue="player" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="player">Player</TabsTrigger>
                <TabsTrigger value="typography">Typography</TabsTrigger>
                <TabsTrigger value="assets">Assets</TabsTrigger>
                <TabsTrigger value="buttons">Buttons</TabsTrigger>
                <TabsTrigger value="carousel">Carousel</TabsTrigger>
              </TabsList>

              {/* Video Player Settings */}
              <TabsContent value="player" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Monitor className="w-5 h-5" />
                      Video Player Styling
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="player-border-width">Border Width (px)</Label>
                          <Slider
                            id="player-border-width"
                            min={0}
                            max={10}
                            step={1}
                            value={playerBorderWidth}
                            onValueChange={setPlayerBorderWidth}
                            className="mt-2"
                          />
                          <span className="text-sm text-gray-500">{playerBorderWidth[0]}px</span>
                        </div>
                        
                        <div>
                          <Label htmlFor="player-border-color">Border Color</Label>
                          <div className="flex items-center gap-3 mt-2">
                            <Input
                              id="player-border-color"
                              type="color"
                              value={playerBorderColor}
                              onChange={(e) => setPlayerBorderColor(e.target.value)}
                              className="w-16 h-10 p-1"
                            />
                            <Input
                              value={playerBorderColor}
                              onChange={(e) => setPlayerBorderColor(e.target.value)}
                              placeholder="#404040"
                              className="flex-1"
                            />
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="player-corner-radius">Corner Radius (px)</Label>
                          <Slider
                            id="player-corner-radius"
                            min={0}
                            max={50}
                            step={1}
                            value={playerCornerRadius}
                            onValueChange={setPlayerCornerRadius}
                            className="mt-2"
                          />
                          <span className="text-sm text-gray-500">{playerCornerRadius[0]}px</span>
                        </div>
                        
                        <div>
                          <Label htmlFor="player-bg-color">Background Color</Label>
                          <div className="flex items-center gap-3 mt-2">
                            <Input
                              id="player-bg-color"
                              type="color"
                              value={playerBackgroundColor}
                              onChange={(e) => setPlayerBackgroundColor(e.target.value)}
                              className="w-16 h-10 p-1"
                            />
                            <Input
                              value={playerBackgroundColor}
                              onChange={(e) => setPlayerBackgroundColor(e.target.value)}
                              placeholder="#000000"
                              className="flex-1"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Typography Settings */}
              <TabsContent value="typography" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Type className="w-5 h-5" />
                      Font & Typography
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="primary-font">Primary Font</Label>
                          <Select value={primaryFont} onValueChange={setPrimaryFont}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <optgroup label="Web Fonts">
                                {webFonts.map(font => (
                                  <SelectItem key={font} value={font}>{font}</SelectItem>
                                ))}
                              </optgroup>
                              <optgroup label="System Fonts">
                                {systemFonts.map(font => (
                                  <SelectItem key={font} value={font}>{font}</SelectItem>
                                ))}
                              </optgroup>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <Label htmlFor="secondary-font">Secondary Font</Label>
                          <Select value={secondaryFont} onValueChange={setSecondaryFont}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <optgroup label="Web Fonts">
                                {webFonts.map(font => (
                                  <SelectItem key={font} value={font}>{font}</SelectItem>
                                ))}
                              </optgroup>
                              <optgroup label="System Fonts">
                                {systemFonts.map(font => (
                                  <SelectItem key={font} value={font}>{font}</SelectItem>
                                ))}
                              </optgroup>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="font-size">Font Size (px)</Label>
                          <Slider
                            id="font-size"
                            min={12}
                            max={24}
                            step={1}
                            value={fontSize}
                            onValueChange={setFontSize}
                            className="mt-2"
                          />
                          <span className="text-sm text-gray-500">{fontSize[0]}px</span>
                        </div>
                        
                        <div>
                          <Label htmlFor="font-weight">Font Weight</Label>
                          <Select value={fontWeight} onValueChange={setFontWeight}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="300">Light (300)</SelectItem>
                              <SelectItem value="normal">Normal (400)</SelectItem>
                              <SelectItem value="500">Medium (500)</SelectItem>
                              <SelectItem value="600">Semi Bold (600)</SelectItem>
                              <SelectItem value="bold">Bold (700)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div>
                      <Label htmlFor="custom-font">Custom Font URL</Label>
                      <Input
                        id="custom-font"
                        placeholder="https://fonts.googleapis.com/css2?family=YourFont"
                        value={customFont}
                        onChange={(e) => setCustomFont(e.target.value)}
                        className="mt-2"
                      />
                      <p className="text-sm text-gray-500 mt-1">
                        Import custom fonts from Google Fonts or other CDNs
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Assets Settings */}
              <TabsContent value="assets" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Image className="w-5 h-5" />
                      Logo & Assets
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Logo Upload */}
                      <div className="space-y-4">
                        <h4 className="font-semibold">Logo Settings</h4>
                        <div>
                          <Label htmlFor="logo-upload">Upload Logo</Label>
                          <div className="mt-2 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                            <input
                              id="logo-upload"
                              type="file"
                              accept="image/*"
                              onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'logo')}
                              className="hidden"
                            />
                            <label htmlFor="logo-upload" className="cursor-pointer">
                              <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                              <p className="text-sm text-gray-600">
                                {logoFile ? logoFile.name : 'Click to upload logo'}
                              </p>
                              <p className="text-xs text-gray-500">PNG, JPG, SVG up to 2MB</p>
                            </label>
                          </div>
                        </div>
                        
                        <div>
                          <Label htmlFor="logo-position">Logo Position</Label>
                          <Select value={logoPosition} onValueChange={setLogoPosition}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="top-left">Top Left</SelectItem>
                              <SelectItem value="top-right">Top Right</SelectItem>
                              <SelectItem value="bottom-left">Bottom Left</SelectItem>
                              <SelectItem value="bottom-right">Bottom Right</SelectItem>
                              <SelectItem value="center">Center</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <Label htmlFor="logo-size">Logo Size (px)</Label>
                          <Slider
                            id="logo-size"
                            min={50}
                            max={300}
                            step={10}
                            value={logoSize}
                            onValueChange={setLogoSize}
                            className="mt-2"
                          />
                          <span className="text-sm text-gray-500">{logoSize[0]}px</span>
                        </div>
                      </div>
                      
                      {/* Cursor Upload */}
                      <div className="space-y-4">
                        <h4 className="font-semibold">Custom Cursor</h4>
                        <div>
                          <Label htmlFor="cursor-upload">Upload Cursor Icon</Label>
                          <div className="mt-2 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                            <input
                              id="cursor-upload"
                              type="file"
                              accept=".svg,.png,.cur"
                              onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'cursor')}
                              className="hidden"
                            />
                            <label htmlFor="cursor-upload" className="cursor-pointer">
                              <Mouse className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                              <p className="text-sm text-gray-600">
                                {cursorFile ? cursorFile.name : 'Click to upload cursor'}
                              </p>
                              <p className="text-xs text-gray-500">SVG, PNG, CUR up to 1MB</p>
                            </label>
                          </div>
                        </div>
                        
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                          <h5 className="font-medium text-blue-900 mb-2">Cursor Guidelines</h5>
                          <ul className="text-sm text-blue-800 space-y-1">
                            <li>• Recommended size: 32x32px or 16x16px</li>
                            <li>• SVG format provides best quality</li>
                            <li>• Ensure cursor has a clear hotspot</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Button Settings */}
              <TabsContent value="buttons" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ShoppingBag className="w-5 h-5" />
                      Button Customization
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="button-text">Button Text</Label>
                          <Select value={buttonText} onValueChange={setButtonText}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {carouselButtonTexts.map(text => (
                                <SelectItem key={text} value={text}>{text}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <Label htmlFor="button-primary-color">Primary Color</Label>
                          <div className="flex items-center gap-3 mt-2">
                            <Input
                              id="button-primary-color"
                              type="color"
                              value={buttonPrimaryColor}
                              onChange={(e) => setButtonPrimaryColor(e.target.value)}
                              className="w-16 h-10 p-1"
                            />
                            <Input
                              value={buttonPrimaryColor}
                              onChange={(e) => setButtonPrimaryColor(e.target.value)}
                              placeholder="#404040"
                              className="flex-1"
                            />
                          </div>
                        </div>
                        
                        <div>
                          <Label htmlFor="button-hover-color">Hover Color</Label>
                          <div className="flex items-center gap-3 mt-2">
                            <Input
                              id="button-hover-color"
                              type="color"
                              value={buttonHoverColor}
                              onChange={(e) => setButtonHoverColor(e.target.value)}
                              className="w-16 h-10 p-1"
                            />
                            <Input
                              value={buttonHoverColor}
                              onChange={(e) => setButtonHoverColor(e.target.value)}
                              placeholder="#303030"
                              className="flex-1"
                            />
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="button-text-color">Text Color</Label>
                          <div className="flex items-center gap-3 mt-2">
                            <Input
                              id="button-text-color"
                              type="color"
                              value={buttonTextColor}
                              onChange={(e) => setButtonTextColor(e.target.value)}
                              className="w-16 h-10 p-1"
                            />
                            <Input
                              value={buttonTextColor}
                              onChange={(e) => setButtonTextColor(e.target.value)}
                              placeholder="#ffffff"
                              className="flex-1"
                            />
                          </div>
                        </div>
                        
                        <div>
                          <Label htmlFor="button-corner-radius">Corner Radius (px)</Label>
                          <Slider
                            id="button-corner-radius"
                            min={0}
                            max={25}
                            step={1}
                            value={buttonCornerRadius}
                            onValueChange={setButtonCornerRadius}
                            className="mt-2"
                          />
                          <span className="text-sm text-gray-500">{buttonCornerRadius[0]}px</span>
                        </div>
                        
                        {/* Button Preview */}
                        <div>
                          <Label>Button Preview</Label>
                          <div className="mt-2 p-4 bg-gray-100 rounded-lg">
                            <Button
                              style={{
                                backgroundColor: buttonPrimaryColor,
                                color: buttonTextColor,
                                borderRadius: `${buttonCornerRadius[0]}px`,
                                fontSize: `${fontSize[0]}px`,
                                fontFamily: primaryFont,
                                fontWeight: fontWeight
                              }}
                              className="transition-colors"
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = buttonHoverColor;
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = buttonPrimaryColor;
                              }}
                            >
                              {buttonText}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Carousel Settings */}
              <TabsContent value="carousel" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Layout className="w-5 h-5" />
                      Product Carousel Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-6">
                      {/* Position Settings */}
                      <div>
                        <Label>Carousel Position</Label>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-2">
                          {carouselPositions.map(position => (
                            <div 
                              key={position.id}
                              className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                                carouselPosition === position.id 
                                  ? 'border-[#404040] bg-blue-50' 
                                  : 'border-gray-300 hover:border-gray-400'
                              }`}
                              onClick={() => setCarouselPosition(position.id)}
                            >
                              <h4 className="font-medium">{position.label}</h4>
                              <p className="text-sm text-gray-600">{position.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-center space-x-2">
                          <Switch
                            id="carousel-constant"
                            checked={carouselConstant}
                            onCheckedChange={setCarouselConstant}
                          />
                          <Label htmlFor="carousel-constant">Show carousel constantly during playback</Label>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Switch
                            id="show-thumbnails"
                            checked={showThumbnails}
                            onCheckedChange={setShowThumbnails}
                          />
                          <Label htmlFor="show-thumbnails">Show product thumbnails</Label>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Switch
                            id="show-prices"
                            checked={showPrices}
                            onCheckedChange={setShowPrices}
                          />
                          <Label htmlFor="show-prices">Show product prices</Label>
                        </div>
                      </div>
                      
                      <Separator />
                      
                      {/* Appearance Settings */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <div className="flex items-center space-x-2">
                            <Switch
                              id="carousel-transparent"
                              checked={carouselTransparent}
                              onCheckedChange={setCarouselTransparent}
                            />
                            <Label htmlFor="carousel-transparent">Transparent Background</Label>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Switch
                              id="carousel-border-enabled"
                              checked={carouselBorderEnabled}
                              onCheckedChange={setCarouselBorderEnabled}
                            />
                            <Label htmlFor="carousel-border-enabled">Show Border</Label>
                          </div>
                          
                          {!carouselTransparent && (
                            <div>
                              <Label htmlFor="carousel-bg-color">Background Color</Label>
                              <div className="flex items-center gap-3 mt-2">
                                <Input
                                  id="carousel-bg-color"
                                  type="color"
                                  value={carouselBackgroundColor}
                                  onChange={(e) => setCarouselBackgroundColor(e.target.value)}
                                  className="w-16 h-10 p-1"
                                />
                                <Input
                                  value={carouselBackgroundColor}
                                  onChange={(e) => setCarouselBackgroundColor(e.target.value)}
                                  placeholder="#ffffff"
                                  className="flex-1"
                                />
                              </div>
                            </div>
                          )}
                          
                          {carouselBorderEnabled && (
                            <div>
                              <Label htmlFor="carousel-border-width">Border Width (px)</Label>
                              <Slider
                                id="carousel-border-width"
                                min={0}
                                max={10}
                                step={1}
                                value={carouselBorderWidth}
                                onValueChange={setCarouselBorderWidth}
                                className="mt-2"
                              />
                              <span className="text-sm text-gray-500">{carouselBorderWidth[0]}px</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="space-y-4">
                          {carouselBorderEnabled && (
                            <div>
                              <Label htmlFor="carousel-border-color">Border Color</Label>
                              <div className="flex items-center gap-3 mt-2">
                                <Input
                                  id="carousel-border-color"
                                  type="color"
                                  value={carouselBorderColor}
                                  onChange={(e) => setCarouselBorderColor(e.target.value)}
                                  className="w-16 h-10 p-1"
                                />
                                <Input
                                  value={carouselBorderColor}
                                  onChange={(e) => setCarouselBorderColor(e.target.value)}
                                  placeholder="#e0e0e0"
                                  className="flex-1"
                                />
                              </div>
                            </div>
                          )}
                          
                          <div>
                            <Label htmlFor="carousel-corner-radius">Corner Radius (px)</Label>
                            <Slider
                              id="carousel-corner-radius"
                              min={0}
                              max={50}
                              step={1}
                              value={carouselCornerRadius}
                              onValueChange={setCarouselCornerRadius}
                              className="mt-2"
                            />
                            <span className="text-sm text-gray-500">{carouselCornerRadius[0]}px</span>
                          </div>
                          
                          <div>
                            <Label htmlFor="carousel-size">Carousel Size (px)</Label>
                            <Slider
                              id="carousel-size"
                              min={200}
                              max={600}
                              step={50}
                              value={carouselSize}
                              onValueChange={setCarouselSize}
                              className="mt-2"
                            />
                            <span className="text-sm text-gray-500">{carouselSize[0]}px</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Live Preview Panel */}
          <div className="xl:col-span-1">
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="w-5 w-5" />
                  Live Preview
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Button
                    variant={previewDevice === 'desktop' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPreviewDevice('desktop')}
                  >
                    <Monitor className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={previewDevice === 'mobile' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPreviewDevice('mobile')}
                  >
                    <Smartphone className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className={`mx-auto ${previewDevice === 'mobile' ? 'max-w-sm' : 'max-w-full'}`}>
                  {/* Video Player Preview */}
                  <div 
                    className="relative bg-black aspect-video mb-4"
                    style={{
                      borderWidth: `${playerBorderWidth[0]}px`,
                      borderColor: playerBorderColor,
                      borderStyle: 'solid',
                      borderRadius: `${playerCornerRadius[0]}px`,
                      backgroundColor: playerBackgroundColor
                    }}
                  >
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Play className="w-12 h-12 text-white opacity-50" />
                    </div>
                    
                    {/* Logo Preview */}
                    {logoFile && (
                      <div 
                        className={`absolute w-16 h-16 bg-white rounded opacity-80 flex items-center justify-center text-xs ${
                          logoPosition === 'top-left' ? 'top-2 left-2' :
                          logoPosition === 'top-right' ? 'top-2 right-2' :
                          logoPosition === 'bottom-left' ? 'bottom-2 left-2' :
                          logoPosition === 'bottom-right' ? 'bottom-2 right-2' :
                          'top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2'
                        }`}
                        style={{ width: `${logoSize[0]/4}px`, height: `${logoSize[0]/4}px` }}
                      >
                        Logo
                      </div>
                    )}
                    
                    {/* Carousel Preview */}
                    {carouselPosition !== 'end' && (
                      <div 
                        className={`absolute ${
                          carouselPosition === 'top' ? 'top-2 left-1/2 transform -translate-x-1/2' :
                          carouselPosition === 'bottom' ? 'bottom-2 left-1/2 transform -translate-x-1/2' :
                          carouselPosition === 'left' ? 'left-2 top-1/2 transform -translate-y-1/2 flex-col' :
                          carouselPosition === 'right' ? 'right-2 top-1/2 transform -translate-y-1/2 flex-col' :
                          'top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2'
                        }`}
                        style={{
                          width: carouselPosition === 'left' || carouselPosition === 'right' ? '80px' : `${carouselSize[0]/4}px`,
                          height: carouselPosition === 'left' || carouselPosition === 'right' ? '120px' : '80px',
                          backgroundColor: carouselTransparent ? 'transparent' : carouselBackgroundColor,
                          borderWidth: carouselBorderEnabled ? `${carouselBorderWidth[0]}px` : '0px',
                          borderColor: carouselBorderColor,
                          borderStyle: 'solid',
                          borderRadius: `${carouselCornerRadius[0]}px`
                        }}
                      >
                        <div className={`p-1 h-full ${
                          carouselPosition === 'left' || carouselPosition === 'right' 
                            ? 'flex flex-col gap-1' 
                            : 'flex items-center gap-2'
                        }`}>
                          {/* Product Item */}
                          <div className={`flex ${
                            carouselPosition === 'left' || carouselPosition === 'right' 
                              ? 'flex-col items-center' 
                              : 'items-center gap-2'
                          }`}>
                            {showThumbnails && (
                              <div 
                                className="bg-gray-300 rounded flex-shrink-0"
                                style={{ 
                                  width: carouselPosition === 'left' || carouselPosition === 'right' ? '40px' : '50px',
                                  height: carouselPosition === 'left' || carouselPosition === 'right' ? '40px' : '40px'
                                }}
                              >
                                <div className="w-full h-full bg-gradient-to-br from-blue-200 to-blue-400 rounded"></div>
                              </div>
                            )}
                            
                            <div className={`flex ${
                              carouselPosition === 'left' || carouselPosition === 'right' 
                                ? 'flex-col items-center text-center' 
                                : 'flex-col'
                            }`}>
                              {showPrices && (
                                <span 
                                  className="font-semibold text-gray-800"
                                  style={{ 
                                    fontSize: carouselPosition === 'left' || carouselPosition === 'right' ? '8px' : '10px',
                                    fontFamily: primaryFont
                                  }}
                                >
                                  $99
                                </span>
                              )}
                              
                              <Button
                                size="sm"
                                style={{
                                  backgroundColor: buttonPrimaryColor,
                                  color: buttonTextColor,
                                  borderRadius: `${buttonCornerRadius[0]}px`,
                                  fontSize: carouselPosition === 'left' || carouselPosition === 'right' ? '7px' : '8px',
                                  fontFamily: primaryFont,
                                  fontWeight: fontWeight,
                                  padding: carouselPosition === 'left' || carouselPosition === 'right' ? '2px 4px' : '4px 8px'
                                }}
                                className="text-xs"
                              >
                                {buttonText}
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {/* Style Summary */}
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Primary Font:</span>
                      <span style={{ fontFamily: primaryFont }}>{primaryFont}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Button Color:</span>
                      <div className="w-4 h-4 rounded" style={{ backgroundColor: buttonPrimaryColor }}></div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Carousel Position:</span>
                      <span className="capitalize">{carouselPosition.replace('-', ' ')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Show Thumbnails:</span>
                      <span>{showThumbnails ? 'Yes' : 'No'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Show Prices:</span>
                      <span>{showPrices ? 'Yes' : 'No'}</span>
                    </div>
                  </div>
                  
                  <Separator className="my-4" />
                  
                  <div className="space-y-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      data-testid="export-css"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export CSS
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      data-testid="copy-code"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copy Embed Code
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}