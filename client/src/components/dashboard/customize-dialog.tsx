import React, { useState, useRef } from 'react';
import { MicIcon, KeyboardIcon, SendIcon, XIcon } from 'lucide-react';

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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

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
  const [inputMethod, setInputMethod] = useState<'text' | 'voice'>('text');
  const [customizationText, setCustomizationText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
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
        type: inputMethod === 'text' ? 'text' : 'voice',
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
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Customize Your Dashboard</DialogTitle>
          <DialogDescription>
            Tell us what you want to see in your dashboard. You can type or speak your preferences.
          </DialogDescription>
        </DialogHeader>
        
        <Tabs 
          defaultValue="text" 
          value={inputMethod} 
          onValueChange={(value) => setInputMethod(value as 'text' | 'voice')}
          className="mt-4"
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="text" className="flex items-center gap-2">
              <KeyboardIcon className="h-4 w-4" />
              <span>Type</span>
            </TabsTrigger>
            <TabsTrigger value="voice" className="flex items-center gap-2">
              <MicIcon className="h-4 w-4" />
              <span>Speak</span>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="text" className="mt-4">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="customization-text">What would you like to see?</Label>
                <div className="flex gap-2">
                  <Input
                    id="customization-text"
                    placeholder="e.g., Show me high-risk transactions from last week"
                    value={customizationText}
                    onChange={(e) => setCustomizationText(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={handleSubmit} size="icon">
                    <SendIcon className="h-4 w-4" />
                  </Button>
                </div>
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
          </TabsContent>
          
          <TabsContent value="voice" className="mt-4">
            <div className="grid gap-4">
              <div className="flex flex-col items-center justify-center gap-4 p-6 border rounded-md">
                {isRecording ? (
                  <>
                    <div className="relative">
                      <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
                        <MicIcon className="h-10 w-10 text-red-500" />
                      </div>
                      <div className="absolute inset-0 bg-red-100 rounded-full animate-ping opacity-75"></div>
                    </div>
                    <p className="text-sm font-medium">Recording... {formatTime(recordingTime)}</p>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={stopRecording}
                      className="flex items-center gap-2"
                    >
                      <XIcon className="h-4 w-4" />
                      <span>Stop Recording</span>
                    </Button>
                  </>
                ) : (
                  <>
                    <Button 
                      variant="outline" 
                      size="lg" 
                      className="w-20 h-20 rounded-full flex items-center justify-center"
                      onClick={startRecording}
                    >
                      <MicIcon className="h-10 w-10" />
                    </Button>
                    <p className="text-sm font-medium">Click to start speaking</p>
                    {customizationText && (
                      <div className="w-full mt-4 p-3 bg-gray-50 rounded-md">
                        <p className="text-sm italic">"{customizationText}"</p>
                      </div>
                    )}
                  </>
                )}
              </div>
              
              {customizationText && !isRecording && (
                <Button onClick={handleSubmit} className="w-full">
                  Apply Customization
                </Button>
              )}
            </div>
          </TabsContent>
        </Tabs>
        
        <DialogFooter className="mt-6">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}