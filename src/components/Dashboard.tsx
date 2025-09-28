import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { PenTool, Code, Film, CircleHelp as HelpCircle, Settings, LogOut, Sparkles, AlertCircle, Copy, Check } from 'lucide-react';
import { useAuth } from '../lib/auth.tsx';
import { ApiService, useApi } from '../lib/api.ts';

const features = [
  {
    id: 'ai-writer',
    title: 'AI Writer',
    icon: PenTool,
    emoji: '📝',
    description: 'Generate compelling content with advanced AI writing assistance',
    color: 'from-blue-500 to-cyan-500'
  },
  {
    id: 'code-assistant',
    title: 'Code Assistant', 
    icon: Code,
    emoji: '💻',
    description: 'Get intelligent code suggestions and debugging help',
    color: 'from-green-500 to-emerald-500'
  },
  {
    id: 'media-summarizer',
    title: 'Media Summarizer',
    icon: Film,
    emoji: '🎬',
    description: 'Summarize videos, podcasts, and audio content instantly',
    color: 'from-purple-500 to-pink-500'
  },
  {
    id: 'qa-generator',
    title: 'Q&A Generator',
    icon: HelpCircle,
    emoji: '❓',
    description: 'Create engaging questions and answers from any content',
    color: 'from-orange-500 to-red-500'
  }
];

export default function Dashboard() {
  const { user, userProfile, logout } = useAuth();
  const navigate = useNavigate();
  const { makeAuthenticatedCall } = useApi();
  
  // Modal states
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState<string>('');
  
  // Form states
  const [prompt, setPrompt] = useState('');
  const [context, setContext] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [content, setContent] = useState('');
  const [summaryType, setSummaryType] = useState<'brief' | 'detailed' | 'bullet-points'>('brief');
  
  // Copy state
  const [copied, setCopied] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleSettings = () => {
    navigate('/settings/profile');
  };

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const resetModal = () => {
    setSelectedFeature(null);
    setResult('');
    setError('');
    setPrompt('');
    setContext('');
    setContent('');
    setIsLoading(false);
  };

  const handleFeatureClick = (featureId: string) => {
    setSelectedFeature(featureId);
  };

  const handleSubmit = async () => {
    if (!prompt.trim() && !content.trim()) return;
    
    setIsLoading(true);
    setError('');
    setResult('');
    
    try {
      let response;
      
      switch (selectedFeature) {
        case 'ai-writer':
          response = await makeAuthenticatedCall(() => 
            ApiService.generateText({ prompt, context })
          );
          setResult(response.text);
          break;
          
        case 'code-assistant':
          response = await makeAuthenticatedCall(() => 
            ApiService.generateCode({ prompt, language, requirements: context })
          );
          setResult(response.code);
          break;
          
        case 'media-summarizer':
        case 'qa-generator':
          response = await makeAuthenticatedCall(() => 
            ApiService.summarizeContent({ 
              content, 
              summaryType: selectedFeature === 'qa-generator' ? 'bullet-points' : summaryType 
            })
          );
          setResult(response.summary);
          break;
          
        default:
          throw new Error('Unknown feature');
      }
    } catch (error: any) {
      setError(error.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                Sparkflow
              </span>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user?.photoURL || ''} alt={(userProfile?.displayName || user?.displayName || 'User')} />
                    <AvatarFallback className="bg-gradient-to-br from-purple-600 to-blue-600 text-white">
                      {(userProfile?.displayName || user?.displayName || user?.email)?.charAt(0)?.toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <div className="flex flex-col space-y-1 p-2">
                  <p className="text-sm font-medium leading-none">{userProfile?.displayName || user?.displayName || 'User'}</p>
                  <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                </div>
                <DropdownMenuItem onClick={handleSettings} className="cursor-pointer">
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  Log Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Welcome back, {userProfile?.displayName?.split(' ')[0] || user?.displayName?.split(' ')[0] || 'there'}! 👋
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Choose from our powerful AI tools to enhance your productivity and creativity.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-6">
          {features.map((feature) => {
            return (
              <Card 
                key={feature.id}
                className="group cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105 border-0 bg-white/70 backdrop-blur-sm"
                onClick={() => handleFeatureClick(feature.id)}
              >
                <CardHeader className="text-center pb-4">
                  <div className="mx-auto mb-4 relative">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow duration-300`}>
                      <span className="text-2xl">{feature.emoji}</span>
                    </div>
                    <div className="absolute -inset-1 bg-gradient-to-br from-purple-600/20 to-blue-600/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"></div>
                  </div>
                  <CardTitle className="text-lg font-semibold text-gray-900 group-hover:text-purple-700 transition-colors">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <CardDescription className="text-gray-600 mb-6 text-sm leading-relaxed">
                    {feature.description}
                  </CardDescription>
                  <Button 
                    className={`w-full bg-gradient-to-r ${feature.color} hover:shadow-lg text-white font-medium transition-all duration-200 group-hover:scale-105`}
                  >
                    Launch
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Additional Stats or Info Section */}
        <div className="mt-16 text-center">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 border border-gray-200/50">
            <h3 className="text-2xl font-semibold text-gray-900 mb-4">
              Ready to supercharge your workflow?
            </h3>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              Join thousands of creators and developers who are already using Sparkflow to enhance their productivity.
            </p>
            <div className="flex justify-center space-x-8 text-sm text-gray-500">
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">50K+</div>
                <div>Active Users</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">1M+</div>
                <div>AI Generations</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">99.9%</div>
                <div>Uptime</div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* AI Feature Modals */}
      <Dialog open={selectedFeature !== null} onOpenChange={() => resetModal()}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedFeature === 'ai-writer' && (
                <>
                  <PenTool className="h-5 w-5" />
                  AI Writer
                </>
              )}
              {selectedFeature === 'code-assistant' && (
                <>
                  <Code className="h-5 w-5" />
                  Code Assistant
                </>
              )}
              {selectedFeature === 'media-summarizer' && (
                <>
                  <Film className="h-5 w-5" />
                  Media Summarizer
                </>
              )}
              {selectedFeature === 'qa-generator' && (
                <>
                  <HelpCircle className="h-5 w-5" />
                  Q&A Generator
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              {selectedFeature === 'ai-writer' && 'Generate compelling content with AI assistance'}
              {selectedFeature === 'code-assistant' && 'Get intelligent code suggestions and solutions'}
              {selectedFeature === 'media-summarizer' && 'Summarize videos, podcasts, and audio content'}
              {selectedFeature === 'qa-generator' && 'Create questions and answers from any content'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Input Forms */}
            {(selectedFeature === 'ai-writer' || selectedFeature === 'code-assistant') && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="prompt">
                    {selectedFeature === 'ai-writer' ? 'Writing Prompt' : 'Code Request'}
                  </Label>
                  <Textarea
                    id="prompt"
                    placeholder={
                      selectedFeature === 'ai-writer' 
                        ? "Describe what you want to write about..." 
                        : "Describe the code you need..."
                    }
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    rows={3}
                  />
                </div>

                {selectedFeature === 'code-assistant' && (
                  <div>
                    <Label htmlFor="language">Programming Language</Label>
                    <Select value={language} onValueChange={setLanguage}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="javascript">JavaScript</SelectItem>
                        <SelectItem value="python">Python</SelectItem>
                        <SelectItem value="typescript">TypeScript</SelectItem>
                        <SelectItem value="java">Java</SelectItem>
                        <SelectItem value="cpp">C++</SelectItem>
                        <SelectItem value="csharp">C#</SelectItem>
                        <SelectItem value="go">Go</SelectItem>
                        <SelectItem value="rust">Rust</SelectItem>
                        <SelectItem value="php">PHP</SelectItem>
                        <SelectItem value="ruby">Ruby</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div>
                  <Label htmlFor="context">
                    {selectedFeature === 'ai-writer' ? 'Additional Context (Optional)' : 'Requirements (Optional)'}
                  </Label>
                  <Textarea
                    id="context"
                    placeholder={
                      selectedFeature === 'ai-writer' 
                        ? "Any specific style, tone, or requirements..." 
                        : "Specific requirements, frameworks, or constraints..."
                    }
                    value={context}
                    onChange={(e) => setContext(e.target.value)}
                    rows={2}
                  />
                </div>
              </div>
            )}

            {(selectedFeature === 'media-summarizer' || selectedFeature === 'qa-generator') && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="content">Content to {selectedFeature === 'media-summarizer' ? 'Summarize' : 'Generate Q&A From'}</Label>
                  <Textarea
                    id="content"
                    placeholder="Paste your content here (text from videos, podcasts, articles, etc.)..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={6}
                  />
                </div>

                {selectedFeature === 'media-summarizer' && (
                  <div>
                    <Label>Summary Type</Label>
                    <Select value={summaryType} onValueChange={(value) => setSummaryType(value as 'brief' | 'detailed' | 'bullet-points')}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="brief">Brief Summary</SelectItem>
                        <SelectItem value="detailed">Detailed Summary</SelectItem>
                        <SelectItem value="bullet-points">Key Points</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            )}

            {/* Generate Button */}
            <Button 
              onClick={handleSubmit}
              disabled={isLoading || (!prompt.trim() && !content.trim())}
              className="w-full"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Generating...
                </div>
              ) : (
                `Generate ${selectedFeature === 'ai-writer' ? 'Content' : selectedFeature === 'code-assistant' ? 'Code' : selectedFeature === 'media-summarizer' ? 'Summary' : 'Q&A'}`
              )}
            </Button>

            {/* Results */}
            {result && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Generated Result</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy(result)}
                    className="flex items-center gap-2"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copied ? 'Copied!' : 'Copy'}
                  </Button>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
                  {selectedFeature === 'code-assistant' ? (
                    <pre className="whitespace-pre-wrap text-sm font-mono">{result}</pre>
                  ) : (
                    <div className="whitespace-pre-wrap text-sm">{result}</div>
                  )}
                </div>
              </div>
            )}

            {/* Usage Info */}
            {userProfile && (
              <div className="text-sm text-gray-500 text-center">
                {selectedFeature === 'ai-writer' && (
                  <p>Characters generated: {userProfile.usage?.textGenerated || 0} / {userProfile.limits?.textGeneration || 10000}</p>
                )}
                {selectedFeature === 'code-assistant' && (
                  <p>Code requests: {userProfile.usage?.codeGenerated || 0} / {userProfile.limits?.codeGeneration || 50}</p>
                )}
                <p>Total API calls: {userProfile.usage?.totalApiCalls || 0}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}