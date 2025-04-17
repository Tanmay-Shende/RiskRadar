import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, StopCircle, Globe } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

interface VoiceInputProps {
  onTextUpdate: (text: string) => void;
  currentText: string;
}

interface LanguageOption {
  code: string;
  name: string;
  flag: string;
}

export default function VoiceInput({ onTextUpdate, currentText }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageOption>(languages[0]);
  const { toast } = useToast();
  
  // Simulated recognition for prototype (will use real Web Speech API in production)
  useEffect(() => {
    if (isListening) {
      // If browser supports speech recognition, we'd use it here
      // For prototype, we'll simulate it with a timeout
      
      // Simulate successful voice recognition after 3 seconds
      const timer = setTimeout(() => {
        // Generate a transcript based on the selected language
        const simulatedTexts: Record<string, string> = {
          'en-US': 'Block transactions from high-risk countries and IP addresses.',
          'es-ES': 'Bloquear transacciones de países y direcciones IP de alto riesgo.',
          'fr-FR': 'Bloquer les transactions provenant de pays à haut risque et d\'adresses IP.',
          'ja-JP': '高リスク国とIPアドレスからのトランザクションをブロックします。',
          'zh-CN': '阻止来自高风险国家和IP地址的交易。'
        };
        
        const newText = simulatedTexts[selectedLanguage.code] || simulatedTexts['en-US'];
        setTranscript(newText);
        
        // Append to the current text
        if (currentText) {
          onTextUpdate(`${currentText} ${newText}`);
        } else {
          onTextUpdate(newText);
        }
        
        setIsListening(false);
        
        toast({
          title: "Voice recognition completed",
          description: `Added text in ${selectedLanguage.name}`
        });
      }, 3000);
      
      return () => clearTimeout(timer);
    }
  }, [isListening, selectedLanguage, onTextUpdate, currentText, toast]);
  
  const toggleListening = () => {
    if (!isListening) {
      // Check if browser supports speech recognition (for actual implementation)
      if (typeof window !== 'undefined' && 
          ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
        
        // In the actual implementation, we would:
        // 1. Initialize the SpeechRecognition API
        // 2. Set the language
        // 3. Start listening
        
        setIsListening(true);
        toast({
          description: `Listening for speech in ${selectedLanguage.name}...`
        });
      } else {
        // Browser doesn't support speech recognition
        // In prototype, we'll just simulate it
        setIsListening(true);
        toast({
          description: `Listening for speech in ${selectedLanguage.name}...`
        });
      }
    } else {
      // Stop listening
      setIsListening(false);
    }
  };
  
  return (
    <div className="flex items-center">
      {/* Language selector dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant="outline"
            size="sm"
            className="h-7 px-2 mr-1 flex items-center gap-1"
          >
            <span className="mr-1">{selectedLanguage.flag}</span>
            <Globe className="h-3 w-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {languages.map((lang) => (
            <DropdownMenuItem
              key={lang.code}
              onClick={() => setSelectedLanguage(lang)}
              className="flex items-center gap-2"
            >
              <span>{lang.flag}</span>
              <span>{lang.name}</span>
              {selectedLanguage.code === lang.code && (
                <Badge variant="outline" className="ml-auto">Active</Badge>
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      
      {/* Voice input button */}
      <Button
        variant={isListening ? "destructive" : "outline"}
        size="sm" 
        className={`h-7 px-2 flex items-center ${
          isListening ? 'animate-pulse' : ''
        }`}
        onClick={toggleListening}
      >
        {isListening ? (
          <>
            <StopCircle className="h-4 w-4 mr-1" />
            Stop
          </>
        ) : (
          <>
            <Mic className="h-4 w-4 mr-1" />
            {selectedLanguage.code === 'en-US' ? 'Speak' : 'Voice'}
          </>
        )}
      </Button>
    </div>
  );
}

// Language options with flag emojis
const languages: LanguageOption[] = [
  { code: 'en-US', name: 'English', flag: '🇺🇸' },
  { code: 'es-ES', name: 'Español', flag: '🇪🇸' },
  { code: 'fr-FR', name: 'Français', flag: '🇫🇷' },
  { code: 'ja-JP', name: '日本語', flag: '🇯🇵' },
  { code: 'zh-CN', name: '中文', flag: '🇨🇳' }
];