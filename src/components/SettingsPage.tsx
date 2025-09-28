import { useState, useEffect } from 'react';
import { useNavigate, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, User, ChartBar as BarChart3, Shield, Upload, Sparkles, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../lib/auth.tsx';

const sidebarItems = [
  { id: 'profile', label: 'Profile', icon: User, emoji: '👤' },
  { id: 'usage', label: 'Usage', icon: BarChart3, emoji: '📊' },
  { id: 'account', label: 'Account', icon: Shield, emoji: '🔐' }
];

function ProfileSection() {
  const { user, userProfile, updateUserProfile, refreshUserProfile } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (userProfile?.displayName) {
      setDisplayName(userProfile.displayName);
    } else if (user?.displayName) {
      setDisplayName(user.displayName);
    }
  }, [user, userProfile]);

  const handleSaveChanges = async () => {
    if (!displayName.trim()) {
      setMessage({ type: 'error', text: 'Display name cannot be empty' });
      return;
    }

    setIsSaving(true);
    setMessage(null);
    
    try {
      await updateUserProfile(displayName.trim());
      await refreshUserProfile();
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Failed to update profile' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarUpload = () => {
    setIsUploading(true);
    // TODO: Implement actual avatar upload to Firebase Storage
    setTimeout(() => {
      setIsUploading(false);
      setMessage({ type: 'error', text: 'Avatar upload feature coming soon!' });
    }, 1500);
  };

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Public Profile</h2>
        <p className="text-gray-600 mt-1">Manage your public profile information</p>
      </div>

      <Card>
        <CardContent className="p-6 space-y-6">
          {/* Avatar Section */}
          <div className="flex items-center space-x-4">
            <Avatar className="w-20 h-20">
              <AvatarImage src={user?.photoURL || ''} alt={(userProfile?.displayName || user?.displayName || 'User')} />
              <AvatarFallback className="bg-gradient-to-br from-purple-600 to-blue-600 text-white text-xl">
                {(userProfile?.displayName || user?.displayName || user?.email)?.charAt(0)?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <Button 
                onClick={handleAvatarUpload}
                disabled={isUploading}
                variant="outline"
                className="flex items-center space-x-2"
              >
                <Upload className="w-4 h-4" />
                <span>{isUploading ? 'Uploading...' : 'Upload a new picture'}</span>
              </Button>
              <p className="text-sm text-gray-500 mt-1">JPG, PNG, or GIF (max 5MB)</p>
            </div>
          </div>

          <Separator />

          {message && (
            <Alert variant={message.type === 'error' ? 'destructive' : 'default'}>
              {message.type === 'error' ? (
                <AlertCircle className="h-4 w-4" />
              ) : (
                <CheckCircle className="h-4 w-4" />
              )}
              <AlertDescription>{message.text}</AlertDescription>
            </Alert>
          )}

          {/* Form Fields */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="displayName">Display Name</Label>
              <Input
                id="displayName"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="mt-1"
                placeholder="Enter your display name"
              />
            </div>
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                value={user?.email || ''}
                disabled
                className="mt-1 bg-gray-50"
              />
              <p className="text-sm text-gray-500 mt-1">Email cannot be changed</p>
            </div>
            <div>
              <Label>Account Created</Label>
              <p className="text-sm text-gray-600 mt-1">
                {userProfile?.createdAt ? new Date(userProfile.createdAt).toLocaleDateString() : 'Unknown'}
              </p>
            </div>
          </div>

          <Button 
            onClick={handleSaveChanges} 
            disabled={isSaving || !displayName.trim() || displayName === (userProfile?.displayName || user?.displayName)}
            className="w-full sm:w-auto"
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function UsageSection() {
  const { userProfile, refreshUserProfile } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const loadUsageData = async () => {
      setIsLoading(true);
      try {
        await refreshUserProfile();
      } catch (error: any) {
        setError(error.message || 'Failed to load usage data');
      } finally {
        setIsLoading(false);
      }
    };

    loadUsageData();
  }, [refreshUserProfile]);

  const usage = userProfile?.usage || {
    textGenerated: 0,
    codeGenerated: 0,
    documentsCreated: 0,
    minutesTranscribed: 0,
    totalApiCalls: 0,
  };

  const limits = userProfile?.limits || {
    textGeneration: 10000,
    codeGeneration: 50,
    documentCreation: 20,
    transcription: 120,
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Monthly Usage</h2>
        <p className="text-gray-600 mt-1">Your free plan usage resets on the 1st of each month.</p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Text Generation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <span>📝</span>
                <span>Text Generation</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{usage.textGenerated.toLocaleString()} / {limits.textGeneration.toLocaleString()} characters used</span>
                  <span>{Math.round((usage.textGenerated / limits.textGeneration) * 100)}%</span>
                </div>
                <Progress value={(usage.textGenerated / limits.textGeneration) * 100} className="w-full" />
              </div>
            </CardContent>
          </Card>

          {/* Code Generation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <span>💻</span>
                <span>Code Generation</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{usage.codeGenerated} / {limits.codeGeneration} requests used</span>
                  <span>{Math.round((usage.codeGenerated / limits.codeGeneration) * 100)}%</span>
                </div>
                <Progress value={(usage.codeGenerated / limits.codeGeneration) * 100} className="w-full" />
              </div>
            </CardContent>
          </Card>

          {/* Audio & Video Transcription */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <span>🎤</span>
                <span>Audio & Video Transcription</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{usage.minutesTranscribed} / {limits.transcription} minutes used</span>
                  <span>{Math.round((usage.minutesTranscribed / limits.transcription) * 100)}%</span>
                </div>
                <Progress value={(usage.minutesTranscribed / limits.transcription) * 100} className="w-full" />
              </div>
            </CardContent>
          </Card>

          {/* Overall Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <span>📊</span>
                <span>Overall Statistics</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{usage.totalApiCalls}</div>
                  <div className="text-sm text-blue-700">Total API Calls</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{usage.documentsCreated}</div>
                  <div className="text-sm text-green-700">Documents Created</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {userProfile?.createdAt ? Math.floor((Date.now() - new Date(userProfile.createdAt).getTime()) / (1000 * 60 * 60 * 24)) : 0}
                  </div>
                  <div className="text-sm text-purple-700">Days Active</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Upgrade Prompt */}
        <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-blue-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">Need more usage?</h3>
                <p className="text-gray-600 text-sm mt-1">Upgrade to Pro for unlimited AI generations and priority support.</p>
              </div>
              <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
                Upgrade
              </Button>
            </div>
          </CardContent>
        </Card>
        </div>
      )}
    </div>
  );
}

function AccountSection() {
  const { user, logout, deleteAccount } = useAuth();
  const navigate = useNavigate();
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string>('');

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error: any) {
      setError(error.message || 'Failed to log out');
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmation !== 'DELETE') return;
    
    setIsDeleting(true);
    setError('');
    
    try {
      await deleteAccount();
      navigate('/login');
    } catch (error: any) {
      setError(error.message || 'Failed to delete account. You may need to sign in again.');
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Account Settings</h2>
        <p className="text-gray-600 mt-1">Manage your account preferences and security</p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <CardDescription>Your account details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div>
            <Label>Email</Label>
            <p className="text-sm text-gray-600">{user?.email}</p>
          </div>
          <div>
            <Label>User ID</Label>
            <p className="text-sm text-gray-600 font-mono">{user?.uid}</p>
          </div>
          <div>
            <Label>Email Verified</Label>
            <p className="text-sm text-gray-600">{user?.emailVerified ? 'Yes' : 'No'}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Session Management</CardTitle>
          <CardDescription>Sign out of your current session</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleLogout} variant="outline" className="w-full sm:w-auto">
            Log Out
          </Button>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-200">
        <CardHeader>
          <CardTitle className="text-red-600">Danger Zone</CardTitle>
          <CardDescription>
            These actions are permanent and cannot be undone. Please proceed with caution.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">Delete Account</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete your account and remove all your data from our servers.
                  
                  <div className="mt-4">
                    <Label htmlFor="delete-confirm">Type "DELETE" to confirm:</Label>
                    <Input
                      id="delete-confirm"
                      value={deleteConfirmation}
                      onChange={(e) => setDeleteConfirmation(e.target.value)}
                      placeholder="DELETE"
                      className="mt-2"
                    />
                  </div>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setDeleteConfirmation('')}>
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteAccount}
                  disabled={deleteConfirmation !== 'DELETE' || isDeleting}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {isDeleting ? 'Deleting...' : 'Delete Account'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
}

export default function SettingsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const currentSection = location.pathname.split('/').pop() || 'profile';

  const handleBack = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <Button variant="ghost" onClick={handleBack} className="mr-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                Settings
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Sidebar */}
          <div className="lg:col-span-1">
            <Card className="bg-white/70 backdrop-blur-sm border-0">
              <CardContent className="p-0">
                <nav className="space-y-1 p-4">
                  {sidebarItems.map((item) => {
                    const IconComponent = item.icon;
                    const isActive = currentSection === item.id;
                    
                    return (
                      <Link
                        key={item.id}
                        to={`/settings/${item.id}`}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 border border-purple-200'
                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                        }`}
                      >
                        <span className="text-lg">{item.emoji}</span>
                        <IconComponent className="h-4 w-4" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Right Content Area */}
          <div className="lg:col-span-3">
            <div className="bg-white/70 backdrop-blur-sm rounded-lg border-0 shadow-sm p-6">
              <Routes>
                <Route path="profile" element={<ProfileSection />} />
                <Route path="usage" element={<UsageSection />} />
                <Route path="account" element={<AccountSection />} />
                <Route path="*" element={<ProfileSection />} />
              </Routes>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}