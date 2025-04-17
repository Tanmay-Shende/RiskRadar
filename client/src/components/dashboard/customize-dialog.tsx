import React, { useState, useRef } from 'react';
import { MicIcon, SendIcon, XIcon } from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface CustomizationRequest {
  type: string;
  content: string;
}

interface CustomizeDialogProps {
  open: boolean;
  onClose: () => void;
  onCustomize: (request: CustomizationRequest) => void;
}

export default function CustomizeDialog({ open, onClose, onCustomize }: CustomizeDialogProps) {
  const [customizationText, setCustomizationText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  // For voice recognition
  const startRecording = () => {
    setIsRecording(true);
    setRecordingTime(0);
    
    // Start a timer to track recording duration
    timerRef.current = setInterval(() => {
      setRecordingTime(prev => prev + 1);
    }, 1000);
    
    // Simulate recording for demo purposes
    // In a real app, we would use the Web Speech API or another speech recognition service
    setTimeout(() => {
      stopRecording();
      setCustomizationText("Show me a dashboard focused on high-risk transactions from last week");
    }, 3000);
  };
  
  const stopRecording = () => {
    setIsRecording(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };
  
  const handleSubmit = () => {
    if (customizationText.trim()) {
      onCustomize({
        type: 'text',
        content: customizationText.trim()
      });
      setCustomizationText('');
      onClose();
    }
  };
  
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Customize Your Dashboard</DialogTitle>
          <DialogDescription>
            Tell us what you want to see in your dashboard. You can type or use voice input.
          </DialogDescription>
        </DialogHeader>
        
        <div className="mt-4">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="customization-text">What would you like to see?</Label>
              <div className="relative">
                <Input
                  ref={inputRef}
                  id="customization-text"
                  placeholder="e.g., Show me high-risk transactions from last week"
                  value={customizationText}
                  onChange={(e) => setCustomizationText(e.target.value)}
                  className="pr-16" // Add padding for the buttons
                  onKeyPress={handleKeyPress}
                />
                <div className="absolute right-0 top-0 h-full flex items-center pr-2 gap-1">
                  {isRecording ? (
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="icon"
                      className="h-8 w-8 text-red-500 animate-pulse"
                      onClick={stopRecording}
                    >
                      <XIcon className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="icon"
                      className="h-8 w-8 text-gray-500 hover:text-primary-500"
                      onClick={startRecording}
                    >
                      <MicIcon className="h-4 w-4" />
                    </Button>
                  )}
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="icon"
                    className="h-8 w-8 text-primary-500"
                    onClick={handleSubmit}
                  >
                    <SendIcon className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              {isRecording && (
                <div className="flex items-center justify-center text-sm text-red-500 font-medium mt-1">
                  Recording... {formatTime(recordingTime)}
                </div>
              )}
            </div>
            <div className="text-sm text-muted-foreground">
              <p>Example requests:</p>
              <ul className="list-disc pl-5 mt-1">
                <li>Show me a dashboard focused on high-risk transactions</li>
                <li>I want to see more information about blocked transactions</li>
                <li>Focus on fraud attempts from Nigeria</li>
              </ul>
            </div>
          </div>
        </div>
        
        <DialogFooter className="mt-6">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!customizationText.trim()}>
            Apply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}