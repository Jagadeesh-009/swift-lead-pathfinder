import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Send, Bot, User, Download, ExternalLink } from 'lucide-react';

interface LeadData {
  name: string;
  phone: string;
  email: string;
  status: 'student' | 'professional' | '';
  background: 'tech' | 'non-tech' | '';
  careerPath: string;
  readiness: 'yes' | 'no' | 'maybe' | '';
  isQualified: boolean;
}

interface Message {
  id: string;
  type: 'bot' | 'user';
  content: string;
  timestamp: Date;
  isOption?: boolean;
  options?: string[];
}

const LeadQualificationChatbot = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'bot',
      content: "Hi there! 👋 Welcome to SwiftSell's exclusive webinar qualification. I'm here to help you discover amazing career opportunities in tech. Let's start with your name - what should I call you?",
      timestamp: new Date()
    }
  ]);
  
  const [leadData, setLeadData] = useState<LeadData>({
    name: '',
    phone: '',
    email: '',
    status: '',
    background: '',
    careerPath: '',
    readiness: '',
    isQualified: false
  });
  
  const [currentInput, setCurrentInput] = useState('');
  const [currentStep, setCurrentStep] = useState('name');
  const [isComplete, setIsComplete] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState('');
  const [showWebhookInput, setShowWebhookInput] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const addMessage = (type: 'bot' | 'user', content: string, options?: string[]) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      type,
      content,
      timestamp: new Date(),
      isOption: !!options,
      options
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const getConditionalMessage = (status: string, background: string, careerPath: string) => {
    if (status === 'student' && background === 'tech') {
      return "Great! You're eligible for our Full Stack Fast-Track program. This is perfect for students with a tech foundation who want to accelerate their career! 🚀";
    } else if (status === 'professional' && background === 'non-tech') {
      return "Awesome! Many professionals like you have transitioned successfully into tech. Your professional experience is actually a huge advantage in the tech industry! 💼";
    } else if (status === 'student' && background === 'non-tech') {
      return "Excellent! Starting your tech journey as a student gives you a fantastic head start. We have specialized programs designed just for beginners like you! 🎓";
    } else if (status === 'professional' && background === 'tech') {
      return "Perfect! As a working professional with tech experience, you're ideally positioned to advance to senior roles or transition to high-growth areas like " + careerPath + "! 🔥";
    }
    return "That's great! Based on your background, we have several exciting opportunities that could be perfect for you! ✨";
  };

  const handleSendMessage = () => {
    if (!currentInput.trim()) return;

    addMessage('user', currentInput);
    processUserResponse(currentInput);
    setCurrentInput('');
  };

  const handleOptionClick = (option: string) => {
    addMessage('user', option);
    processUserResponse(option);
  };

  const processUserResponse = (response: string) => {
    const lowerResponse = response.toLowerCase();
    
    // Check for exit signals
    if (lowerResponse.includes('not interested') || lowerResponse.includes('no thanks') || lowerResponse.includes('stop')) {
      addMessage('bot', "No worries at all! Thank you for your time, and feel free to reach out if you ever change your mind. Have a wonderful day! 😊");
      setIsComplete(true);
      return;
    }

    switch (currentStep) {
      case 'name':
        setLeadData(prev => ({ ...prev, name: response }));
        setTimeout(() => {
          addMessage('bot', `Nice to meet you, ${response}! 📱 Could you please share your phone number? This helps us send you important updates about the webinar.`);
          setCurrentStep('phone');
        }, 1000);
        break;

      case 'phone':
        setLeadData(prev => ({ ...prev, phone: response }));
        setTimeout(() => {
          addMessage('bot', "Perfect! 📧 Last contact detail - what's your email address? We'll send you the webinar link and exclusive resources.");
          setCurrentStep('email');
        }, 1000);
        break;

      case 'email':
        setLeadData(prev => ({ ...prev, email: response }));
        setTimeout(() => {
          addMessage('bot', "Excellent! Now let's see what opportunities might be perfect for you. Are you currently a student or a working professional?", ['Student', 'Working Professional']);
          setCurrentStep('status');
        }, 1000);
        break;

      case 'status':
        const status = lowerResponse.includes('student') ? 'student' : 'professional';
        setLeadData(prev => ({ ...prev, status }));
        setTimeout(() => {
          addMessage('bot', "Great! Do you have a tech background, or are you looking to transition from a non-tech field?", ['Tech Background', 'Non-Tech Background']);
          setCurrentStep('background');
        }, 1000);
        break;

      case 'background':
        const background = lowerResponse.includes('tech background') ? 'tech' : 'non-tech';
        setLeadData(prev => ({ ...prev, background }));
        setTimeout(() => {
          addMessage('bot', "Awesome! Which career path interests you most?", ['Full Stack Development', 'Data Science', 'UI/UX Design', 'DevOps', 'Product Management']);
          setCurrentStep('careerPath');
        }, 1000);
        break;

      case 'careerPath':
        setLeadData(prev => ({ ...prev, careerPath: response }));
        const conditionalMsg = getConditionalMessage(leadData.status, leadData.background, response);
        setTimeout(() => {
          addMessage('bot', conditionalMsg);
          setTimeout(() => {
            addMessage('bot', "One final question - are you ready to start your journey in the next 30 days?", ['Yes, absolutely!', 'Maybe, need more info', 'No, just exploring']);
            setCurrentStep('readiness');
          }, 2000);
        }, 1000);
        break;

      case 'readiness':
        let readiness: 'yes' | 'no' | 'maybe' = 'maybe';
        if (lowerResponse.includes('yes') || lowerResponse.includes('absolutely')) {
          readiness = 'yes';
        } else if (lowerResponse.includes('no') || lowerResponse.includes('exploring')) {
          readiness = 'no';
        }
        
        const finalLeadData = {
          ...leadData,
          readiness,
          isQualified: readiness === 'yes' || readiness === 'maybe'
        };
        
        setLeadData(finalLeadData);
        
        setTimeout(() => {
          if (finalLeadData.isQualified) {
            addMessage('bot', "🎉 Fantastic! You're qualified for our exclusive webinar. You'll receive the details shortly. We're excited to help you transform your career!");
            setTimeout(() => {
              addMessage('bot', "📊 Your lead information has been captured. Click below to send it to our team or download the details.");
              setShowWebhookInput(true);
            }, 2000);
          } else {
            addMessage('bot', "Thank you for your interest! While you might not be ready right now, feel free to reach out when you're ready to take the next step. Best of luck! 🌟");
          }
          setIsComplete(true);
        }, 1000);
        break;
    }
  };

  const generateLeadJSON = () => {
    return {
      lead_id: `LEAD_${Date.now()}`,
      timestamp: new Date().toISOString(),
      source: "SwiftSell_Chatbot",
      contact_info: {
        name: leadData.name,
        phone: leadData.phone,
        email: leadData.email
      },
      qualification_data: {
        status: leadData.status,
        background: leadData.background,
        career_path: leadData.careerPath,
        readiness: leadData.readiness,
        is_qualified: leadData.isQualified
      },
      webinar_eligible: leadData.isQualified,
      priority_score: leadData.readiness === 'yes' ? 'high' : leadData.readiness === 'maybe' ? 'medium' : 'low'
    };
  };

  const sendLeadData = async () => {
    if (!webhookUrl.trim()) {
      toast({
        title: "Webhook URL Required",
        description: "Please enter your webhook URL to send lead data.",
        variant: "destructive"
      });
      return;
    }

    const leadJSON = generateLeadJSON();
    
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'no-cors',
        body: JSON.stringify(leadJSON)
      });

      toast({
        title: "Lead Data Sent! ✅",
        description: "Qualified lead information has been transmitted successfully.",
      });
      
      addMessage('bot', "✅ Lead data sent successfully! Our team will be in touch soon.");
    } catch (error) {
      toast({
        title: "Error Sending Data",
        description: "Please check your webhook URL and try again.",
        variant: "destructive"
      });
    }
  };

  const downloadLeadData = () => {
    const leadJSON = generateLeadJSON();
    const dataStr = JSON.stringify(leadJSON, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SwiftSell_Lead_${leadData.name.replace(/\s+/g, '_')}_${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "Lead Data Downloaded! 📥",
      description: "JSON file saved to your downloads folder.",
    });
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl h-[700px] flex flex-col shadow-[var(--shadow-card)]">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-primary-glow p-6 rounded-t-lg">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <Bot className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">SwiftSell Lead Qualification</h1>
              <p className="text-white/80">Professional Career Transformation Assistant</p>
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <ScrollArea className="flex-1 p-6" ref={scrollAreaRef}>
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex items-start gap-3 max-w-[80%] ${message.type === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    message.type === 'bot' ? 'bg-primary' : 'bg-chat-user'
                  }`}>
                    {message.type === 'bot' ? (
                      <Bot className="h-4 w-4 text-white" />
                    ) : (
                      <User className="h-4 w-4 text-chat-user-foreground" />
                    )}
                  </div>
                  <div>
                    <div className={`p-4 rounded-lg ${
                      message.type === 'bot' 
                        ? 'bg-chat-bubble text-chat-bubble-foreground' 
                        : 'bg-chat-user text-chat-user-foreground'
                    }`}>
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    </div>
                    {message.options && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {message.options.map((option, index) => (
                          <Button
                            key={index}
                            variant="outline"
                            size="sm"
                            onClick={() => handleOptionClick(option)}
                            className="border-primary text-primary hover:bg-primary hover:text-white"
                            disabled={isComplete}
                          >
                            {option}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        {/* Lead Actions */}
        {showWebhookInput && (
          <div className="border-t p-4 bg-muted/30">
            <div className="space-y-3">
              <h3 className="font-semibold text-foreground">📤 Send Lead Data</h3>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter your webhook URL (e.g., Zapier webhook)"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={sendLeadData} className="bg-gradient-to-r from-primary to-primary-glow">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Send
                </Button>
                <Button variant="outline" onClick={downloadLeadData}>
                  <Download className="h-4 w-4 mr-2" />
                  Download JSON
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Input Area */}
        {!isComplete && (
          <div className="border-t p-4">
            <div className="flex gap-2">
              <Input
                placeholder="Type your response..."
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1"
              />
              <Button onClick={handleSendMessage} className="bg-gradient-to-r from-primary to-primary-glow">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

export default LeadQualificationChatbot;