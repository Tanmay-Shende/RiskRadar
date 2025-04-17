import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, StopCircle, Globe, FileAudio, Loader2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger,
  DialogFooter 
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { convertDescriptionToRule } from '@/lib/mockNlpRuleConverter';

interface VoiceInputProps {
  onTextUpdate: (text: string) => void;
  currentText: string;
}

interface LanguageOption {
  code: string;
  name: string;
  flag: string;
}

// Map of language codes to example voice commands that can be used to generate rules
const voiceCommandExamples: Record<string, string[]> = {
  'en-US': [
    "Block transactions from high-risk countries and IP addresses",
    "Flag accounts with multiple login attempts within 10 minutes",
    "Add risk score when transaction amount exceeds $10,000",
    "Request verification when user logs in from new device"
  ],
  'es-ES': [
    "Bloquear transacciones de países y direcciones IP de alto riesgo",
    "Marcar cuentas con múltiples intentos de inicio de sesión en 10 minutos",
    "Añadir puntuación de riesgo cuando el monto de la transacción excede $10,000",
    "Solicitar verificación cuando el usuario inicia sesión desde un nuevo dispositivo"
  ],
  'fr-FR': [
    "Bloquer les transactions provenant de pays à haut risque et d'adresses IP",
    "Signaler les comptes avec plusieurs tentatives de connexion en 10 minutes",
    "Ajouter un score de risque lorsque le montant de la transaction dépasse 10 000 €",
    "Demander une vérification lorsque l'utilisateur se connecte depuis un nouvel appareil"
  ],
  'ja-JP': [
    "高リスク国とIPアドレスからのトランザクションをブロックする",
    "10分以内に複数回のログイン試行があるアカウントにフラグを付ける",
    "取引額が10,000ドルを超えるとリスクスコアを追加する",
    "ユーザーが新しいデバイスからログインしたときに確認を要求する"
  ],
  'zh-CN': [
    "阻止来自高风险国家和IP地址的交易",
    "标记10分钟内有多次登录尝试的账户",
    "当交易金额超过10,000美元时添加风险评分",
    "当用户从新设备登录时请求验证"
  ]
};

// Simulates the conversion of voice to rule format
const generateRuleFromVoice = (voiceCommand: string, language: string): string => {
  // Map of common phrases to their rule formats in different languages
  const phraseMap: Record<string, Record<string, string>> = {
    // English phrases
    'block transactions': {
      'en-US': 'If :IP_Address: is in BlockList then ::Decline::',
      'es-ES': 'If :IP_Address: is in BlockList then ::Decline::',
      'fr-FR': 'If :IP_Address: is in BlockList then ::Decline::',
      'ja-JP': 'If :IP_Address: is in BlockList then ::Decline::',
      'zh-CN': 'If :IP_Address: is in BlockList then ::Decline::'
    },
    'high-risk countries': {
      'en-US': 'If :Country_Code: is equal to "RU" then ::Flag_For_Review::',
      'es-ES': 'If :Country_Code: is equal to "RU" then ::Flag_For_Review::',
      'fr-FR': 'If :Country_Code: is equal to "RU" then ::Flag_For_Review::',
      'ja-JP': 'If :Country_Code: is equal to "RU" then ::Flag_For_Review::',
      'zh-CN': 'If :Country_Code: is equal to "RU" then ::Flag_For_Review::'
    },
    'multiple login attempts': {
      'en-US': 'If :Login_Attempts: is greater than 5 within 10 minutes then ::Request_Verification::',
      'es-ES': 'If :Login_Attempts: is greater than 5 within 10 minutes then ::Request_Verification::',
      'fr-FR': 'If :Login_Attempts: is greater than 5 within 10 minutes then ::Request_Verification::',
      'ja-JP': 'If :Login_Attempts: is greater than 5 within 10 minutes then ::Request_Verification::',
      'zh-CN': 'If :Login_Attempts: is greater than 5 within 10 minutes then ::Request_Verification::'
    },
    'transaction amount exceeds': {
      'en-US': 'If :Transaction_Amount: is greater than 10000 then ::Flag_For_Review::',
      'es-ES': 'If :Transaction_Amount: is greater than 10000 then ::Flag_For_Review::',
      'fr-FR': 'If :Transaction_Amount: is greater than 10000 then ::Flag_For_Review::',
      'ja-JP': 'If :Transaction_Amount: is greater than 10000 then ::Flag_For_Review::',
      'zh-CN': 'If :Transaction_Amount: is greater than 10000 then ::Flag_For_Review::'
    },
    'new device': {
      'en-US': 'If :Device_ID: is new and :Transaction_Amount: is greater than 5000 then ::Request_Verification::',
      'es-ES': 'If :Device_ID: is new and :Transaction_Amount: is greater than 5000 then ::Request_Verification::',
      'fr-FR': 'If :Device_ID: is new and :Transaction_Amount: is greater than 5000 then ::Request_Verification::',
      'ja-JP': 'If :Device_ID: is new and :Transaction_Amount: is greater than 5000 then ::Request_Verification::',
      'zh-CN': 'If :Device_ID: is new and :Transaction_Amount: is greater than 5000 then ::Request_Verification::'
    }
  };

  // For the prototype, we'll look for keywords in the voice command
  const lowerCommand = voiceCommand.toLowerCase();
  
  // Try to find matching rules based on keywords
  for (const phrase in phraseMap) {
    if (lowerCommand.includes(phrase.toLowerCase())) {
      return phraseMap[phrase][language] || phraseMap[phrase]['en-US'];
    }
  }
  
  // Default fallback if no specific match
  return 'If :Transaction_Amount: is greater than 10000 then ::Flag_For_Review::';
};

export default function VoiceInput({ onTextUpdate, currentText }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [progress, setProgress] = useState(0);
  const [ruleText, setRuleText] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageOption>(languages[0]);
  const [showRuleDialog, setShowRuleDialog] = useState(false);
  const { toast } = useToast();
  
  // Reference to the speech recognition instance (would be used in a real implementation)
  const recognitionRef = useRef<any>(null);
  
  // Simulated recognition for prototype (will use real Web Speech API in production)
  useEffect(() => {
    if (isListening) {
      // Simulate progress for recording
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 5;
        });
      }, 150);
      
      // Simulate successful voice recognition after 3 seconds
      const timer = setTimeout(() => {
        clearInterval(interval);
        setProgress(100);
        
        // Generate a transcript based on the selected language
        const voiceCommands = voiceCommandExamples[selectedLanguage.code] || voiceCommandExamples['en-US'];
        const randomIndex = Math.floor(Math.random() * voiceCommands.length);
        const newText = voiceCommands[randomIndex];
        
        setTranscript(newText);
        setIsListening(false);
        setIsProcessing(true);
        
        // Simulate processing the speech to text
        setTimeout(() => {
          setIsProcessing(false);
          
          // Create a rule from the voice command
          const generatedRule = generateRuleFromVoice(newText, selectedLanguage.code);
          setRuleText(generatedRule);
          setShowRuleDialog(true);
          
          // Append to the current text
          if (currentText) {
            onTextUpdate(`${currentText} ${newText}`);
          } else {
            onTextUpdate(newText);
          }
          
          toast({
            title: "Voice recognition completed",
            description: `Added text in ${selectedLanguage.name}`
          });
        }, 1000);
      }, 3000);
      
      return () => {
        clearTimeout(timer);
        clearInterval(interval);
      };
    }
  }, [isListening, selectedLanguage, onTextUpdate, currentText, toast]);
  
  const toggleListening = () => {
    if (!isListening) {
      // Reset state for new recording
      setProgress(0);
      setTranscript('');
      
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
      
      // In a real implementation, we would:
      // if (recognitionRef.current) {
      //   recognitionRef.current.stop();
      // }
    }
  };
  
  // Parse the rule text into a rule object for all tabs
  const parseRuleToObject = (ruleText: string) => {
    // Example: "If :IP_Address: is in BlockList then ::Decline::"
    const match = ruleText.match(/If\s+:([^:]+):\s+is\s+([^:]+)\s+then\s+::([^:]+)::/i);
    if (!match) return null;
    
    const [_, field, condition, action] = match;
    
    // Parse the condition part to extract operator and value
    let operator, value;
    
    // Map conditions to standardized operators
    if (condition.toLowerCase().includes('in blocklist')) {
      operator = 'in_blocklist';
      value = true;
    } else if (condition.toLowerCase().includes('greater than')) {
      operator = 'greater_than';
      const valueStr = condition.toLowerCase().replace('greater than', '').trim();
      value = !isNaN(Number(valueStr)) ? Number(valueStr) : valueStr;
    } else if (condition.toLowerCase().includes('less than')) {
      operator = 'less_than';
      const valueStr = condition.toLowerCase().replace('less than', '').trim();
      value = !isNaN(Number(valueStr)) ? Number(valueStr) : valueStr;
    } else if (condition.toLowerCase().includes('equal to') || condition.toLowerCase().includes('equals')) {
      operator = 'equals';
      const valueStr = condition.toLowerCase()
        .replace('equal to', '')
        .replace('equals', '')
        .trim();
      value = !isNaN(Number(valueStr)) ? Number(valueStr) : valueStr;
    } else {
      // For simple "is X" conditions
      operator = 'equals';
      value = condition.trim();
    }
    
    // Create rule object in the format expected by the app
    return {
      type: 'AND',
      conditions: [
        {
          field: field.trim(),
          operator,
          value
        }
      ],
      action: action.trim()
    };
  };

  // Function to apply the rule to all tabs
  const applyRule = () => {
    setShowRuleDialog(false);
    
    // Parse the rule text into a rule object
    const ruleObject = parseRuleToObject(ruleText);
    if (!ruleObject) {
      toast({
        title: "Error applying rule",
        description: "Could not parse the rule text properly",
        variant: "destructive"
      });
      return;
    }
    
    // Apply to all views by triggering parent component handlers
    // This is a simplified approach that simulates what would happen
    // when we have proper parent-child communication
    try {
      // 1. Update the rule's parent component state
      const event = new CustomEvent('rule:update', { 
        bubbles: true,
        detail: { 
          rule: ruleObject,
          ruleText: ruleText
        }
      });
      document.dispatchEvent(event);
      
      // Also dispatch an event specifically for the Natural Script component
      const naturalEvent = new CustomEvent('natural-rule:update', { 
        bubbles: true,
        detail: { 
          ruleText: ruleText
        }
      });
      document.dispatchEvent(naturalEvent);
      
      // 2. Find the natural language tab and update it with the rule
      const naturalTab = document.querySelector('[value="natural"]');
      if (naturalTab) {
        // Click the Natural Script tab to make it active
        (naturalTab as HTMLElement).click();
        
        // Find the textarea in the Natural Script tab and update its value
        setTimeout(() => {
          // Specifically look for the Natural Script textarea by its identifier
          const naturalScriptTextarea = document.querySelector('#natural-rule, [data-testid="natural-script-textarea"]');
          console.log("Found Natural Script textarea:", naturalScriptTextarea);
          
          if (naturalScriptTextarea && naturalScriptTextarea instanceof HTMLTextAreaElement) {
            // First, set the value directly
            naturalScriptTextarea.value = ruleText;
            
            // Trigger multiple events to ensure React components register the change
            const inputEvent = new Event('input', { bubbles: true });
            const changeEvent = new Event('change', { bubbles: true });
            naturalScriptTextarea.dispatchEvent(inputEvent);
            naturalScriptTextarea.dispatchEvent(changeEvent);
            
            // Also use the native setter to ensure React's synthetic events are triggered
            const nativeTextAreaValueSetter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
            if (nativeTextAreaValueSetter) {
              nativeTextAreaValueSetter.call(naturalScriptTextarea, ruleText);
            }
          } else {
            console.warn("Could not find Natural Script textarea by ID or data-testid");
            
            // Fallback: try to find any textarea in the Natural tab that's not the description
            const textareas = document.querySelectorAll('textarea');
            for (let i = 0; i < textareas.length; i++) {
              const textarea = textareas[i];
              if (textarea.id !== 'description') {
                console.log("Fallback: Updating textarea:", textarea);
                textarea.value = ruleText;
                
                const inputEvent = new Event('input', { bubbles: true });
                const changeEvent = new Event('change', { bubbles: true });
                textarea.dispatchEvent(inputEvent);
                textarea.dispatchEvent(changeEvent);
              }
            }
          }
          
          // After updating natural language tab, click on the JSON tab to update it
          const jsonTab = document.querySelector('[value="json"]');
          if (jsonTab) {
            setTimeout(() => {
              (jsonTab as HTMLElement).click();
              
              // Now set the form conditions directly in the parent
              // This is a common approach for deep integrations
              const formStateUpdater = (window as any).updateRuleFormState;
              if (typeof formStateUpdater === 'function') {
                formStateUpdater({ conditions: ruleObject });
              } else {
                // Fallback: inject some JavaScript to update the JSON view
                const script = document.createElement('script');
                script.textContent = `
                  try {
                    const ruleObj = ${JSON.stringify(ruleObject)};
                    // Find any React component instances handling the form state
                    const formElements = document.querySelectorAll('[data-rule-form]');
                    if (formElements.length > 0) {
                      // This is a simplified approach for the prototype
                      // In a real app, we'd use React's state management properly
                      window.__latestRuleObject = ruleObj;
                    }
                  } catch(e) {
                    console.error("Error updating form:", e);
                  }
                `;
                document.head.appendChild(script);
                script.remove();
              }
              
              // Finally, go back to the builder tab to show updates there
              setTimeout(() => {
                const builderTab = document.querySelector('[value="builder"]');
                if (builderTab) {
                  (builderTab as HTMLElement).click();
                }
              }, 100);
            }, 100);
          }
        }, 100);
      }
      
      toast({
        title: "Rule applied",
        description: "The rule has been generated from your voice command and applied to all tabs"
      });
    } catch (error) {
      console.error("Error applying rule:", error);
      toast({
        title: "Error applying rule",
        description: "There was an error applying the rule to all tabs",
        variant: "destructive"
      });
    }
  };
  
  return (
    <>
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
          variant={isListening ? "destructive" : isProcessing ? "secondary" : "outline"}
          size="sm" 
          className={`h-7 px-2 flex items-center ${
            isListening ? 'animate-pulse' : ''
          }`}
          onClick={toggleListening}
          disabled={isProcessing}
          title="Prototype: Click to simulate voice input"
        >
          {isListening ? (
            <>
              <StopCircle className="h-4 w-4 mr-1" />
              Stop
            </>
          ) : isProcessing ? (
            <>
              <Loader2 className="h-4 w-4 mr-1 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Mic className="h-4 w-4 mr-1" />
              {selectedLanguage.code === 'en-US' ? 'Speak (Demo)' : 'Voice (Demo)'}
            </>
          )}
        </Button>
      </div>
      
      {/* Recording progress indicator */}
      {isListening && (
        <div className="fixed top-0 left-0 right-0 p-2 bg-red-100 z-50 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm font-medium text-red-800">Simulating recording in {selectedLanguage.name}...</span>
              <span className="text-xs ml-2 text-red-600">(Demo: actual voice recognition will be implemented later)</span>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-6 text-red-800"
              onClick={toggleListening}
            >
              <StopCircle className="h-4 w-4 mr-1" />
              Stop
            </Button>
          </div>
          <Progress value={progress} className="h-1 bg-red-200" />
        </div>
      )}
      
      {/* Dialog to show the generated rule */}
      <Dialog open={showRuleDialog} onOpenChange={setShowRuleDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generated Rule</DialogTitle>
            <DialogDescription>
              We've converted your voice command into a rule. 
              <span className="text-amber-600 font-medium">
                (Prototype: This is a simulated conversion - actual voice recognition will be implemented later)
              </span>
            </DialogDescription>
          </DialogHeader>
          
          <div className="bg-gray-50 p-3 rounded-md my-4 border">
            <p className="text-sm mb-2">Your voice command:</p>
            <p className="font-medium">{transcript}</p>
          </div>
          
          <div className="bg-blue-50 p-3 rounded-md my-4 border border-blue-100">
            <p className="text-sm mb-2 text-blue-800">Converted to rule format:</p>
            <code className="font-mono text-sm block bg-blue-100 p-2 rounded">
              {ruleText}
            </code>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRuleDialog(false)}>Cancel</Button>
            <Button onClick={applyRule}>Apply Rule</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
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