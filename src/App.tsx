import { useState, useEffect } from 'react'
import { Send, Clock, CheckCircle, XCircle, Copy, History, Folder, ChevronLeft, ChevronRight, Zap, Settings, User, Code, FileText, Sun, Moon, Palette, Bell, Shield, Star, ArrowRight, Play, Shield as ShieldIcon, Zap as ZapIcon, Globe, Database, BarChart3, Users, Check, Sparkles, LogOut } from 'lucide-react'
import { createClient } from '@supabase/supabase-js'
import { Auth } from '@supabase/auth-ui-react'
import { ThemeSupa } from '@supabase/auth-ui-shared'
import type { User as SupabaseUser } from '@supabase/supabase-js'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

function AuthUI({ theme, toggleTheme }: { theme: 'dark' | 'light', toggleTheme: () => void }) {
  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gradient-to-br from-slate-900 via-blue-900 via-purple-900 to-slate-900' : 'bg-gradient-to-br from-blue-50 via-indigo-50 via-purple-50 to-blue-50'} transition-all duration-700 relative overflow-hidden flex items-center justify-center p-4`}>
      <div className={`w-full max-w-md ${theme === 'dark' ? 'bg-slate-800/30' : 'bg-white/30'} backdrop-blur-md border ${theme === 'dark' ? 'border-slate-700' : 'border-gray-200'} rounded-3xl p-8 shadow-2xl`}>
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <div className={`bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 p-4 rounded-3xl shadow-lg shadow-blue-500/25`}>
              <Zap size={48} className="text-white drop-shadow-sm" />
            </div>
          </div>
          <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Welcome to API Forge</h1>
          <p className={`text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Sign in to start testing APIs</p>
        </div>

        <Auth
          supabaseClient={supabase}
          appearance={{
            theme: ThemeSupa,
            variables: {
              default: {
                colors: {
                  brand: '#8b5cf6',
                  brandAccent: '#7c3aed',
                },
              },
            },
          }}
          providers={['google']}
          redirectTo={window.location.origin}
        />

        <div className="mt-6 text-center">
          <button
            onClick={toggleTheme}
            className={`text-sm ${theme === 'dark' ? 'text-gray-400 hover:text-gray-300' : 'text-gray-600 hover:text-gray-700'} transition-colors`}
          >
            {theme === 'dark' ? '☀️ Light mode' : '🌙 Dark mode'}
          </button>
        </div>
      </div>


    </div>
  );
}

function App() {
  const [currentView, setCurrentView] = useState<'landing' | 'app' | 'auth' | 'history'>('landing');
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [url, setUrl] = useState('');
  const [method, setMethod] = useState('GET');
  const [headers, setHeaders] = useState('');
  const [params, setParams] = useState('');
  const [body, setBody] = useState('');
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedHeaders, setCopiedHeaders] = useState(false);
  const [copiedBody, setCopiedBody] = useState(false);
  const [copiedResponse, setCopiedResponse] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'headers' | 'body'>('body');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [autoSave, setAutoSave] = useState(false);
  const [requestHistory, setRequestHistory] = useState<any[]>([]);
  const [collections, setCollections] = useState<any[]>([]);
  const [showCreateCollection, setShowCreateCollection] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [newCollectionDescription, setNewCollectionDescription] = useState('');
  const [showHistoryPanel, setShowHistoryPanel] = useState(false);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<any>(null);
  const [showCollectionsPanel, setShowCollectionsPanel] = useState(false);
  const [editingHistoryItem, setEditingHistoryItem] = useState<any>(null);
  const [editUrl, setEditUrl] = useState('');
  const [editMethod, setEditMethod] = useState('GET');
  const [editHeaders, setEditHeaders] = useState('');
  const [editBody, setEditBody] = useState('');
  const [outputFormat, setOutputFormat] = useState('json');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showSaveToCollection, setShowSaveToCollection] = useState(false);
  const [selectedCollectionForSave, setSelectedCollectionForSave] = useState<any>(null);
  const [requestName, setRequestName] = useState('');
  const [selectedCollection, setSelectedCollection] = useState<any>(null);
  const [collectionRequests, setCollectionRequests] = useState<any[]>([]);
  const [showDemo, setShowDemo] = useState(false);

  const parseHeaders = (headerStr: string) => {
    const headers: { [key: string]: string } = {};
    headerStr.split('\n').forEach(line => {
      const [key, ...value] = line.split(':');
      if (key && value.length) {
        headers[key.trim()] = value.join(':').trim();
      }
    });
    return headers;
  };

  const handleSend = async () => {
    // Validate URL before sending
    if (!url || !url.trim()) {
      setResponse({ error: 'Please enter a valid URL' });
      return;
    }

    // Basic URL validation
    try {
      new URL(url.startsWith('http') ? url : `https://${url}`);
    } catch {
      setResponse({ error: 'Please enter a valid URL (e.g., https://api.example.com)' });
      return;
    }

    setLoading(true);
    setResponse(null);
    try {
      const fullUrl = params ? `${url}?${params}` : url;
      const res = await fetch('http://localhost:3000/proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: fullUrl,
          method,
          headers: parseHeaders(headers),
          body,
          save_to_history: autoSave,
          user_id: user?.id
        }),
      });
      const data = await res.json();
      setResponse(data);

      // Refresh history after successful request
      if (user?.id) {
        fetchHistory();
      }
    } catch (error) {
      setResponse({ error: (error as Error).message });
    }
    setLoading(false);
  };

  const handleSaveToHistory = async () => {
    if (!user?.id || !response) return;

    try {
      const fullUrl = params ? `${url}?${params}` : url;

      // Limit response body size to prevent payload too large errors
      // Store only first 10KB of response for history purposes
      const maxResponseSize = 10240; // 10KB
      let responseBody = response.body;
      let truncated = false;

      if (responseBody && responseBody.length > maxResponseSize) {
        responseBody = responseBody.substring(0, maxResponseSize) + '\n\n[Response truncated - too large for storage]';
        truncated = true;
      }

      await fetch('http://localhost:3000/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          url: fullUrl,
          method,
          headers: parseHeaders(headers),
          body,
          response_status: response.status,
          response_time: response.time,
          response_body: responseBody,
          response_truncated: truncated
        }),
      });

      // Refresh history after saving
      fetchHistory();
    } catch (error) {
      console.error('Failed to save to history:', error);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const copyHeadersToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedHeaders(true);
      setTimeout(() => setCopiedHeaders(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const copyBodyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBody(true);
      setTimeout(() => setCopiedBody(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const copyResponseToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedResponse(true);
      setTimeout(() => setCopiedResponse(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const prettyBody = response?.body ? (() => {
    try {
      return JSON.stringify(JSON.parse(response.body), null, 2);
    } catch {
      return response.body;
    }
  })() : '';

  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      // If user is logged in and we're on landing page, redirect to app
      if (user && currentView === 'landing') {
        setCurrentView('app');
      }
      // Fetch user's data when they log in
      if (user) {
        fetchHistory();
        fetchCollections();
      }
    };

    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user ?? null);
        // If user just logged in, make sure we're on the app view
        if (session?.user && currentView === 'landing') {
          setCurrentView('app');
        }
        // Fetch user's data when they log in
        if (session?.user) {
          fetchHistory();
          fetchCollections();
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [currentView]);

  // Database functions
  const fetchHistory = async () => {
    if (!user?.id) return;
    try {
      const response = await fetch(`http://localhost:3000/history?user_id=${user.id}`);
      const data = await response.json();
      setRequestHistory(data);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    }
  };

  const fetchCollections = async () => {
    if (!user?.id) return;
    try {
      const response = await fetch(`http://localhost:3000/collections?user_id=${user.id}`);
      const data = await response.json();
      setCollections(data);
    } catch (error) {
      console.error('Failed to fetch collections:', error);
    }
  };

  const createCollection = async () => {
    if (!user?.id || !newCollectionName.trim()) return;

    try {
      const response = await fetch('http://localhost:3000/collections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          name: newCollectionName.trim(),
          description: newCollectionDescription.trim()
        })
      });
      const data = await response.json();
      setCollections(prev => [data, ...prev]);
      setNewCollectionName('');
      setNewCollectionDescription('');
      setShowCreateCollection(false);
    } catch (error) {
      console.error('Failed to create collection:', error);
    }
  };

  const deleteCollection = async (collectionId: string) => {
    try {
      await fetch(`http://localhost:3000/collections/${collectionId}`, {
        method: 'DELETE'
      });
      setCollections(prev => prev.filter(c => c.id !== collectionId));
    } catch (error) {
      console.error('Failed to delete collection:', error);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCurrentView('landing');
  };

  const fetchCollectionRequests = async (collectionId: string) => {
    if (!user?.id) return;
    try {
      const response = await fetch(`http://localhost:3000/collections/${collectionId}/requests`);
      const data = await response.json();
      setCollectionRequests(data);
    } catch (error) {
      console.error('Failed to fetch collection requests:', error);
    }
  };

const loadCollectionRequest = (request: any) => {
  setUrl(request.url || '');
  setMethod(request.method || 'GET');
  setHeaders(typeof request.headers === 'string' ? request.headers : '');
  setBody(request.body || '');
  setParams('');
  // Don't clear the response - let the user see any existing response
  // setResponse(null); // Commented out so response remains visible
  setShowCollectionsPanel(false);
  setSelectedCollection(null);
  setCollectionRequests([]);
};

  // Render based on current view
  if (currentView === 'landing') {
    return (
      <div className={`min-h-screen ${theme === 'dark' ? 'bg-gradient-to-br from-slate-900 via-blue-900 via-purple-900 to-slate-900' : 'bg-gradient-to-br from-blue-50 via-indigo-50 via-purple-50 to-blue-50'} transition-all duration-700 relative overflow-hidden`}>
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>

        {/* Animated Background Orbs */}
        <div className="absolute top-20 left-20 w-72 h-72 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-gradient-to-r from-purple-400/15 to-pink-400/15 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-r from-indigo-400/10 to-cyan-400/10 rounded-full blur-3xl animate-pulse delay-500" />

        {/* Header */}
        <header className={`${theme === 'dark' ? 'bg-slate-800/80' : 'bg-white/90'} backdrop-blur-xl border-b ${theme === 'dark' ? 'border-slate-700/50' : 'border-gray-200/50'} px-8 py-5 relative z-10`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 p-3 rounded-2xl shadow-lg shadow-blue-500/25`}>
                <Zap size={28} className="text-white drop-shadow-sm" />
              </div>
              <div>
                <h1 className={`text-2xl font-bold bg-gradient-to-r ${theme === 'dark' ? 'from-white to-gray-300' : 'from-gray-900 to-gray-600'} bg-clip-text text-transparent`}>API Forge</h1>
                <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} tracking-wide`}>Professional API Testing Platform</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={toggleTheme}
                className={`group relative p-3 rounded-xl ${theme === 'dark' ? 'bg-slate-700/80 hover:bg-slate-600/80 border border-slate-600/50' : 'bg-gray-100/80 hover:bg-gray-200/80 border border-gray-200/50'} transition-all duration-300 hover:scale-105 hover:shadow-lg backdrop-blur-sm`}
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              >
                {theme === 'dark' ? (
                  <Sun size={22} className="text-yellow-400 group-hover:text-yellow-300 transition-colors" />
                ) : (
                  <Moon size={22} className="text-blue-600 group-hover:text-blue-700 transition-colors" />
                )}
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-yellow-500/10 to-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
              <button
                onClick={() => setCurrentView('app')}
                className="group relative px-8 py-4 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white font-bold text-lg rounded-2xl hover:from-blue-700 hover:via-purple-700 hover:to-indigo-700 transition-all duration-500 hover:scale-110 shadow-2xl hover:shadow-blue-500/30 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                <div className="relative flex items-center gap-3">
                  <Play size={24} className="group-hover:rotate-12 transition-transform duration-300" />
                  <span>Start Testing APIs</span>
                  <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform duration-300" />
                </div>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="relative z-10">
          {/* Hero Section */}
          <section className="px-8 py-20 text-center">
            <div className="max-w-4xl mx-auto">
              <div className="flex justify-center mb-8">
                <div className="relative">
                  <div className={`bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 p-6 rounded-3xl shadow-2xl shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-500 hover:scale-110`}>
                    <Zap size={64} className="text-white drop-shadow-sm" />
                  </div>
                  <div className="absolute -top-2 -right-2">
                    <Sparkles size={32} className="text-yellow-400 animate-pulse" />
                  </div>
                </div>
              </div>

              <h1 className={`text-6xl font-bold mb-6 bg-gradient-to-r ${theme === 'dark' ? 'from-white via-blue-100 to-purple-200' : 'from-gray-900 via-blue-800 to-purple-800'} bg-clip-text text-transparent`}>
                API Forge
              </h1>
              <p className={`text-xl mb-8 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} max-w-2xl mx-auto leading-relaxed`}>
                The most powerful and beautiful API testing platform. Test, debug, and document your APIs with professional-grade tools and stunning visuals.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
                <button
                  onClick={() => setCurrentView('app')}
                  className="group relative px-8 py-4 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white font-bold text-lg rounded-2xl hover:from-blue-700 hover:via-purple-700 hover:to-indigo-700 transition-all duration-300 hover:scale-105 shadow-2xl hover:shadow-blue-500/25 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                  <div className="relative flex items-center gap-3">
                    <Play size={24} />
                    <span>Start Testing APIs</span>
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
                <button
                  onClick={() => setShowDemo(true)}
                  className={`group relative px-4 sm:px-6 lg:px-8 py-3 sm:py-4 ${theme === 'dark' ? 'bg-slate-800/50 hover:bg-slate-700/50 border border-slate-600/50' : 'bg-white/50 hover:bg-gray-50/50 border border-gray-300/50'} backdrop-blur-sm text-base sm:text-lg font-medium rounded-2xl transition-all duration-300 hover:scale-105 shadow-lg overflow-hidden`}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                  <div className="relative flex items-center gap-2 sm:gap-3">
                    <Play size={18} className="sm:w-5 sm:h-5 group-hover:scale-110 transition-transform duration-300" />
                    <span className="whitespace-nowrap">Watch Demo</span>
                  </div>
                </button>
              </div>

              {/* Demo Modal */}
              {showDemo && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                  <div className={`w-full max-w-5xl max-h-[90vh] ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} rounded-2xl shadow-2xl overflow-hidden`}>
                    <div className="flex items-center justify-between p-6 border-b border-gray-200/50">
                      <div className="flex items-center gap-3">
                        <Play size={24} className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} />
                        <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>API Forge Demo</h2>
                      </div>
                      <button
                        onClick={() => setShowDemo(false)}
                        className={`p-2 rounded-xl ${theme === 'dark' ? 'hover:bg-slate-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'} transition-colors`}
                      >
                        ✕
                      </button>
                    </div>

                    <div className="p-8 max-h-[70vh] overflow-y-auto">
                      <div className="space-y-8">
                        {/* Introduction */}
                        <div className="text-center">
                          <h3 className={`text-3xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            How API Forge Works
                          </h3>
                          <p className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} max-w-3xl mx-auto`}>
                            Follow this step-by-step guide to understand how to use API Forge for testing your APIs effectively.
                          </p>
                        </div>

                        {/* Step 1 */}
                        <div className={`p-8 rounded-2xl border ${theme === 'dark' ? 'bg-slate-700/30 border-slate-600' : 'bg-blue-50 border-blue-200'}`}>
                          <div className="flex items-start gap-6">
                            <div className={`w-12 h-12 rounded-full ${theme === 'dark' ? 'bg-blue-600' : 'bg-blue-600'} flex items-center justify-center flex-shrink-0`}>
                              <span className="text-white font-bold text-xl">1</span>
                            </div>
                            <div className="flex-1">
                              <h4 className={`text-2xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Enter Your API Endpoint</h4>
                              <p className={`text-lg mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                                Start by entering the URL of the API endpoint you want to test. API Forge supports all standard HTTP methods including GET, POST, PUT, DELETE, and PATCH.
                              </p>
                              {/* Mock Dashboard Image */}
                              <div className={`p-6 rounded-xl border ${theme === 'dark' ? 'bg-slate-800 border-slate-600' : 'bg-gray-100 border-gray-300'}`}>
                                <div className="flex items-center gap-4 mb-4">
                                  <div className={`px-3 py-1 rounded text-sm font-medium ${theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-600 text-white'}`}>GET</div>
                                  <div className={`flex-1 h-10 rounded-lg ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'} border ${theme === 'dark' ? 'border-slate-600' : 'border-gray-300'}`}></div>
                                </div>
                                <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} text-center`}>URL Input Field</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Step 2 */}
                        <div className={`p-8 rounded-2xl border ${theme === 'dark' ? 'bg-slate-700/30 border-slate-600' : 'bg-green-50 border-green-200'}`}>
                          <div className="flex items-start gap-6">
                            <div className={`w-12 h-12 rounded-full ${theme === 'dark' ? 'bg-green-600' : 'bg-green-600'} flex items-center justify-center flex-shrink-0`}>
                              <span className="text-white font-bold text-xl">2</span>
                            </div>
                            <div className="flex-1">
                              <h4 className={`text-2xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Configure Headers & Body</h4>
                              <p className={`text-lg mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                                Add custom headers like Authorization tokens, Content-Type, and other required headers. For POST/PUT requests, include your JSON payload in the request body.
                              </p>
                              {/* Mock Headers & Body */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-slate-800 border-slate-600' : 'bg-gray-100 border-gray-300'}`}>
                                  <h5 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Headers</h5>
                                  <div className={`h-20 rounded ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`}></div>
                                </div>
                                <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-slate-800 border-slate-600' : 'bg-gray-100 border-gray-300'}`}>
                                  <h5 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Request Body</h5>
                                  <div className={`h-20 rounded ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`}></div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Step 3 */}
                        <div className={`p-8 rounded-2xl border ${theme === 'dark' ? 'bg-slate-700/30 border-slate-600' : 'bg-purple-50 border-purple-200'}`}>
                          <div className="flex items-start gap-6">
                            <div className={`w-12 h-12 rounded-full ${theme === 'dark' ? 'bg-purple-600' : 'bg-purple-600'} flex items-center justify-center flex-shrink-0`}>
                              <span className="text-white font-bold text-xl">3</span>
                            </div>
                            <div className="flex-1">
                              <h4 className={`text-2xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Send Request & View Response</h4>
                              <p className={`text-lg mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                                Click "Send Request" to execute your API call. Instantly view the response status, headers, and formatted JSON data. API Forge provides real-time response times and detailed error information.
                              </p>
                              {/* Mock Response Panel */}
                              <div className={`p-6 rounded-xl border ${theme === 'dark' ? 'bg-slate-800 border-slate-600' : 'bg-gray-100 border-gray-300'}`}>
                                <div className="flex items-center gap-4 mb-4">
                                  <div className={`px-3 py-1 rounded text-sm font-medium ${theme === 'dark' ? 'bg-green-600 text-white' : 'bg-green-600 text-white'}`}>200 OK</div>
                                  <div className={`px-3 py-1 rounded text-sm ${theme === 'dark' ? 'bg-blue-900/30 text-blue-300' : 'bg-blue-50 text-blue-700'}`}>150ms</div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                  <div className={`p-3 rounded ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`}>
                                    <h6 className={`text-sm font-medium mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Response Headers</h6>
                                    <div className={`h-16 rounded ${theme === 'dark' ? 'bg-slate-600' : 'bg-gray-300'}`}></div>
                                  </div>
                                  <div className={`p-3 rounded ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`}>
                                    <h6 className={`text-sm font-medium mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Response Body</h6>
                                    <div className={`h-16 rounded ${theme === 'dark' ? 'bg-slate-600' : 'bg-gray-300'}`}></div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Step 4 */}
                        <div className={`p-8 rounded-2xl border ${theme === 'dark' ? 'bg-slate-700/30 border-slate-600' : 'bg-orange-50 border-orange-200'}`}>
                          <div className="flex items-start gap-6">
                            <div className={`w-12 h-12 rounded-full ${theme === 'dark' ? 'bg-orange-600' : 'bg-orange-600'} flex items-center justify-center flex-shrink-0`}>
                              <span className="text-white font-bold text-xl">4</span>
                            </div>
                            <div className="flex-1">
                              <h4 className={`text-2xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Organize with Collections</h4>
                              <p className={`text-lg mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                                Save your API requests to organized collections for easy access and team collaboration. Group related endpoints together and share them with your development team.
                              </p>
                              {/* Mock Collections */}
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {[1, 2, 3].map((i) => (
                                  <div key={i} className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-slate-800 border-slate-600' : 'bg-gray-100 border-gray-300'}`}>
                                    <div className={`w-8 h-8 rounded ${theme === 'dark' ? 'bg-blue-600' : 'bg-blue-600'} mb-2`}></div>
                                    <div className={`h-3 rounded mb-1 ${theme === 'dark' ? 'bg-slate-600' : 'bg-gray-300'}`}></div>
                                    <div className={`h-2 rounded ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`}></div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Step 5 */}
                        <div className={`p-8 rounded-2xl border ${theme === 'dark' ? 'bg-slate-700/30 border-slate-600' : 'bg-indigo-50 border-indigo-200'}`}>
                          <div className="flex items-start gap-6">
                            <div className={`w-12 h-12 rounded-full ${theme === 'dark' ? 'bg-indigo-600' : 'bg-indigo-600'} flex items-center justify-center flex-shrink-0`}>
                              <span className="text-white font-bold text-xl">5</span>
                            </div>
                            <div className="flex-1">
                              <h4 className={`text-2xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Review Request History</h4>
                              <p className={`text-lg mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                                Access your complete request history with detailed logs, response times, and the ability to re-run previous requests. Perfect for debugging and monitoring API performance.
                              </p>
                              {/* Mock History */}
                              <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-slate-800 border-slate-600' : 'bg-gray-100 border-gray-300'}`}>
                                <div className="space-y-3">
                                  {[1, 2, 3].map((i) => (
                                    <div key={i} className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'} flex items-center justify-between`}>
                                      <div className="flex items-center gap-3">
                                        <div className={`px-2 py-1 rounded text-xs font-medium ${theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-600 text-white'}`}>GET</div>
                                        <div className={`h-3 w-32 rounded ${theme === 'dark' ? 'bg-slate-600' : 'bg-gray-400'}`}></div>
                                      </div>
                                      <div className={`px-2 py-1 rounded text-xs ${theme === 'dark' ? 'bg-green-900/30 text-green-300' : 'bg-green-50 text-green-700'}`}>200</div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* CTA */}
                        <div className="text-center pt-8">
                          <button
                            onClick={() => {
                              setShowDemo(false);
                              setCurrentView('app');
                            }}
                            className="px-8 py-4 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white font-bold text-lg rounded-2xl hover:from-blue-700 hover:via-purple-700 hover:to-indigo-700 transition-all duration-300 hover:scale-105 shadow-2xl hover:shadow-blue-500/25"
                          >
                            Start Using API Forge
                          </button>
                          <p className={`text-sm mt-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            Ready to test your first API? Click above to launch the application.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Features Section */}
          <section className="px-8 py-20">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <h2 className={`text-4xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Why Choose API Forge?</h2>
                <p className={`text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} max-w-2xl mx-auto`}>
                  Experience the future of API testing with cutting-edge features and breathtaking design
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {/* Feature 1 */}
                <div className={`group p-8 ${theme === 'dark' ? 'bg-slate-800/30' : 'bg-white/30'} backdrop-blur-md border ${theme === 'dark' ? 'border-slate-700' : 'border-gray-200'} rounded-3xl hover:scale-105 transition-all duration-300 shadow-xl hover:shadow-2xl`}>
                  <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-gradient-to-br from-blue-500 to-blue-600' : 'bg-gradient-to-br from-blue-600 to-blue-700'} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <ZapIcon size={32} className="text-white" />
                  </div>
                  <h3 className={`text-xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Lightning Fast</h3>
                  <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Test APIs with incredible speed and real-time response monitoring. Experience sub-millisecond performance.
                  </p>
                </div>

                {/* Feature 2 */}
                <div className={`group p-8 ${theme === 'dark' ? 'bg-slate-800/30' : 'bg-white/30'} backdrop-blur-md border ${theme === 'dark' ? 'border-slate-700' : 'border-gray-200'} rounded-3xl hover:scale-105 transition-all duration-300 shadow-xl hover:shadow-2xl`}>
                  <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-gradient-to-br from-green-500 to-green-600' : 'bg-gradient-to-br from-green-600 to-green-700'} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <ShieldIcon size={32} className="text-white" />
                  </div>
                  <h3 className={`text-xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Enterprise Security</h3>
                  <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Bank-level security with encrypted connections and secure token management for all your API testing needs.
                  </p>
                </div>

                {/* Feature 3 */}
                <div className={`group p-8 ${theme === 'dark' ? 'bg-slate-800/30' : 'bg-white/30'} backdrop-blur-md border ${theme === 'dark' ? 'border-slate-700' : 'border-gray-200'} rounded-3xl hover:scale-105 transition-all duration-300 shadow-xl hover:shadow-2xl`}>
                  <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-gradient-to-br from-purple-500 to-purple-600' : 'bg-gradient-to-br from-purple-600 to-purple-700'} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <Database size={32} className="text-white" />
                  </div>
                  <h3 className={`text-xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Smart Collections</h3>
                  <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Organize your API requests into collections with advanced filtering, searching, and collaboration features.
                  </p>
                </div>

                {/* Feature 4 */}
                <div className={`group p-8 ${theme === 'dark' ? 'bg-slate-800/30' : 'bg-white/30'} backdrop-blur-md border ${theme === 'dark' ? 'border-slate-700' : 'border-gray-200'} rounded-3xl hover:scale-105 transition-all duration-300 shadow-xl hover:shadow-2xl`}>
                  <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-gradient-to-br from-indigo-500 to-indigo-600' : 'bg-gradient-to-br from-indigo-600 to-indigo-700'} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <BarChart3 size={32} className="text-white" />
                  </div>
                  <h3 className={`text-xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Advanced Analytics</h3>
                  <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Detailed performance metrics, response time analysis, and comprehensive API testing reports.
                  </p>
                </div>

                {/* Feature 5 */}
                <div className={`group p-8 ${theme === 'dark' ? 'bg-slate-800/30' : 'bg-white/30'} backdrop-blur-md border ${theme === 'dark' ? 'border-slate-700' : 'border-gray-200'} rounded-3xl hover:scale-105 transition-all duration-300 shadow-xl hover:shadow-2xl`}>
                  <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-gradient-to-br from-pink-500 to-pink-600' : 'bg-gradient-to-br from-pink-600 to-pink-700'} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <Users size={32} className="text-white" />
                  </div>
                  <h3 className={`text-xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Team Collaboration</h3>
                  <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Share collections, collaborate on API testing, and work together seamlessly with your development team.
                  </p>
                </div>

                {/* Feature 6 */}
                <div className={`group p-8 ${theme === 'dark' ? 'bg-slate-800/30' : 'bg-white/30'} backdrop-blur-md border ${theme === 'dark' ? 'border-slate-700' : 'border-gray-200'} rounded-3xl hover:scale-105 transition-all duration-300 shadow-xl hover:shadow-2xl`}>
                  <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-gradient-to-br from-cyan-500 to-cyan-600' : 'bg-gradient-to-br from-cyan-600 to-cyan-700'} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <Globe size={32} className="text-white" />
                  </div>
                  <h3 className={`text-xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Global Scale</h3>
                  <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Test APIs from multiple global regions with our worldwide infrastructure and CDN-powered testing.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Stats Section */}
          <section className={`py-20 ${theme === 'dark' ? 'bg-slate-800/20' : 'bg-white/20'} backdrop-blur-sm`}>
            <div className="max-w-4xl mx-auto px-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                <div>
                  <div className={`text-4xl font-bold mb-2 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>99.9%</div>
                  <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Uptime</div>
                </div>
                <div>
                  <div className={`text-4xl font-bold mb-2 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>500ms</div>
                  <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Avg Response</div>
                </div>
                <div>
                  <div className={`text-4xl font-bold mb-2 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>10M+</div>
                  <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Requests/Month</div>
                </div>
                <div>
                  <div className={`text-4xl font-bold mb-2 ${theme === 'dark' ? 'text-pink-400' : 'text-pink-600'}`}>24/7</div>
                  <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Support</div>
                </div>
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="px-8 py-20">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className={`text-4xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Ready to Forge Your APIs?
              </h2>
              <p className={`text-xl mb-8 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Join thousands of developers who trust API Forge for their API testing needs.
              </p>
              <button
                onClick={() => setCurrentView('app')}
                className="group relative px-12 py-6 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white font-bold text-xl rounded-3xl hover:from-blue-700 hover:via-purple-700 hover:to-indigo-700 transition-all duration-500 hover:scale-105 shadow-2xl hover:shadow-blue-500/25 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                <div className="relative flex items-center gap-4">
                  <Zap size={28} />
                  <span>Launch API Forge</span>
                  <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />
                </div>
              </button>
            </div>
          </section>
        </main>
      </div>
    );
  }

  // Show auth UI if user is not authenticated and we're in app view
  if (!user && currentView === 'app') {
    return <AuthUI theme={theme} toggleTheme={toggleTheme} />;
  }

  // History View
  if (currentView === 'history') {
    return (
      <div className={`min-h-screen ${theme === 'dark' ? 'bg-gradient-to-br from-slate-900 via-blue-900 via-purple-900 to-slate-900' : 'bg-gradient-to-br from-blue-50 via-indigo-50 via-purple-50 to-blue-50'} transition-all duration-700 relative`}>
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>

        {/* Animated Background Orbs */}
        <div className="absolute top-20 left-20 w-72 h-72 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-gradient-to-r from-purple-400/15 to-pink-400/15 rounded-full blur-3xl animate-pulse delay-1000" />

        {/* Top Header */}
        <header className={`${theme === 'dark' ? 'bg-slate-800/80' : 'bg-white/90'} backdrop-blur-xl border-b ${theme === 'dark' ? 'border-slate-700/50 shadow-lg shadow-slate-900/20' : 'border-gray-200/50 shadow-lg shadow-gray-900/5'} px-8 py-5 relative z-10`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setCurrentView('app')}
                className={`group relative p-3 rounded-xl ${theme === 'dark' ? 'bg-slate-700/80 hover:bg-slate-600/80 border border-slate-600/50' : 'bg-gray-100/80 hover:bg-gray-200/80 border border-gray-200/50'} transition-all duration-300 hover:scale-105 hover:shadow-lg backdrop-blur-sm`}
                title="Back to API Tester"
              >
                <ChevronLeft size={22} className={`${theme === 'dark' ? 'text-gray-300 group-hover:text-white' : 'text-gray-700 group-hover:text-gray-900'} transition-colors`} />
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
              <div className={`bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 p-3 rounded-2xl shadow-lg shadow-blue-500/25`}>
                <History size={28} className="text-white drop-shadow-sm" />
              </div>
              <div>
                <h1 className={`text-2xl font-bold bg-gradient-to-r ${theme === 'dark' ? 'from-white to-gray-300' : 'from-gray-900 to-gray-600'} bg-clip-text text-transparent`}>Request History</h1>
                <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} tracking-wide`}>Full-screen API History Manager</p>
              </div>
            </div>
            <div className="flex items-center gap-3 relative">
              {/* Theme Toggle Button */}
              <button
                onClick={toggleTheme}
                className={`group relative p-3 rounded-xl ${theme === 'dark' ? 'bg-slate-700/80 hover:bg-slate-600/80 border border-slate-600/50' : 'bg-gray-100/80 hover:bg-gray-200/80 border border-gray-200/50'} transition-all duration-300 hover:scale-105 hover:shadow-lg backdrop-blur-sm`}
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              >
                {theme === 'dark' ? (
                  <Sun size={22} className="text-yellow-400 group-hover:text-yellow-300 transition-colors" />
                ) : (
                  <Moon size={22} className="text-blue-600 group-hover:text-blue-700 transition-colors" />
                )}
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-yellow-500/10 to-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            </div>
          </div>
        </header>

        {/* Main History Content */}
        <div className="p-8">
          {requestHistory.length === 0 ? (
            <div className="text-center py-20">
              <History size={96} className={`mx-auto mb-8 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'}`} />
              <h2 className={`text-3xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>No Requests Yet</h2>
              <p className={`text-xl mb-8 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} max-w-2xl mx-auto`}>
                Start making API calls to build your request history. Each request will be saved here for future reference.
              </p>
              <button
                onClick={() => setCurrentView('app')}
                className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-lg rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 hover:scale-105 shadow-2xl hover:shadow-blue-500/25"
              >
                Start Testing APIs
              </button>
            </div>
          ) : selectedHistoryItem ? (
            /* Detailed view of selected history item */
            <div className="space-y-8">
              {/* Request Summary Header */}
              <div className={`p-8 rounded-2xl border ${theme === 'dark' ? 'bg-slate-800/50 border-slate-600' : 'bg-white/50 border-gray-200'} backdrop-blur-sm shadow-xl`}>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setSelectedHistoryItem(null)}
                      className={`p-3 rounded-xl ${theme === 'dark' ? 'hover:bg-slate-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'} transition-colors`}
                      title="Back to history list"
                    >
                      ← Back to History
                    </button>
                    <div className="flex items-center gap-3">
                      <span className={`px-4 py-2 rounded-xl text-sm font-medium ${
                        selectedHistoryItem.method === 'GET' ? 'bg-blue-500 text-white' :
                        selectedHistoryItem.method === 'POST' ? 'bg-green-500 text-white' :
                        selectedHistoryItem.method === 'PUT' ? 'bg-yellow-500 text-white' :
                        selectedHistoryItem.method === 'DELETE' ? 'bg-red-500 text-white' :
                        'bg-gray-500 text-white'
                      }`}>
                        {selectedHistoryItem.method}
                      </span>
                      <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {selectedHistoryItem.url}
                      </h2>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${
                      selectedHistoryItem.response_status >= 200 && selectedHistoryItem.response_status < 300
                        ? `${theme === 'dark' ? 'bg-green-900/30 text-green-300' : 'bg-green-50 text-green-700'}`
                        : `${theme === 'dark' ? 'bg-red-900/30 text-red-300' : 'bg-red-50 text-red-700'}`
                    }`}>
                      <CheckCircle size={20} />
                      <span className="font-medium">Status: {selectedHistoryItem.response_status}</span>
                    </div>
                    <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {new Date(selectedHistoryItem.created_at).toLocaleString()}
                    </div>
                    <button
                      onClick={() => {
                        setEditingHistoryItem(selectedHistoryItem);
                        setEditUrl(selectedHistoryItem.url || '');
                        setEditMethod(selectedHistoryItem.method || 'GET');
                        setEditHeaders(typeof selectedHistoryItem.headers === 'string' ? selectedHistoryItem.headers : '');
                        setEditBody(selectedHistoryItem.body || '');
                      }}
                      className={`px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
                        theme === 'dark'
                          ? 'bg-blue-600 hover:bg-blue-700 text-white'
                          : 'bg-blue-600 hover:bg-blue-700 text-white'
                      }`}
                      title="Edit this request"
                    >
                      Edit Request
                    </button>
                  </div>
                </div>

                {selectedHistoryItem.response_time && (
                  <div className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Response Time: <span className="font-semibold text-blue-500">{selectedHistoryItem.response_time}ms</span>
                  </div>
                )}
              </div>

              {/* Request & Response Details */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                {/* Request Information */}
                <div className={`p-8 rounded-2xl border ${theme === 'dark' ? 'bg-slate-800/50 border-slate-600' : 'bg-white/50 border-gray-200'} backdrop-blur-sm shadow-xl`}>
                  <div className="flex items-center gap-3 mb-6">
                    <Send size={24} className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} />
                    <h3 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Request Details</h3>
                  </div>

                  <div className="space-y-6">
                    {/* Headers */}
                    {selectedHistoryItem.headers && (
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h4 className={`text-lg font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Headers</h4>
                          <button
                            onClick={() => copyHeadersToClipboard(typeof selectedHistoryItem.headers === 'string' ? selectedHistoryItem.headers : JSON.stringify(selectedHistoryItem.headers, null, 2))}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-colors ${
                              theme === 'dark' ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                            }`}
                          >
                            <Copy size={16} />
                            {copiedHeaders ? 'Ready to paste the content' : 'Copy Headers'}
                          </button>
                        </div>
                        <pre className={`p-4 rounded-xl text-sm overflow-auto border max-h-64 ${
                          theme === 'dark' ? 'bg-slate-900 text-gray-300 border-slate-600' : 'bg-gray-50 text-gray-800 border-gray-200'
                        }`}>
                          {typeof selectedHistoryItem.headers === 'string'
                            ? selectedHistoryItem.headers
                            : JSON.stringify(selectedHistoryItem.headers, null, 2)
                          }
                        </pre>
                      </div>
                    )}

                    {/* Request Body */}
                    {selectedHistoryItem.body && (
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h4 className={`text-lg font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Request Body</h4>
                          <button
                            onClick={() => copyBodyToClipboard(selectedHistoryItem.body)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-colors ${
                              theme === 'dark' ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                            }`}
                          >
                            <Copy size={16} />
                            {copiedBody ? 'Ready to paste the content' : 'Copy Body'}
                          </button>
                        </div>
                        <pre className={`p-4 rounded-xl text-sm overflow-auto border max-h-64 ${
                          theme === 'dark' ? 'bg-slate-900 text-gray-300 border-slate-600' : 'bg-gray-50 text-gray-800 border-gray-200'
                        }`}>
                          {(() => {
                            try {
                              return JSON.stringify(JSON.parse(selectedHistoryItem.body), null, 2);
                            } catch {
                              return selectedHistoryItem.body;
                            }
                          })()}
                        </pre>
                      </div>
                    )}

                    {/* Query Parameters */}
                    {selectedHistoryItem.url && selectedHistoryItem.url.includes('?') && (
                      <div>
                        <h4 className={`text-lg font-medium mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Query Parameters</h4>
                        <div className={`p-4 rounded-xl border ${
                          theme === 'dark' ? 'bg-slate-900 border-slate-600' : 'bg-gray-50 border-gray-200'
                        }`}>
                          {selectedHistoryItem.url.split('?')[1]?.split('&').map((param: string) => {
                            const [key, value] = param.split('=');
                            return (
                              <div key={key} className="flex items-center gap-3 py-2 border-b border-gray-200/20 last:border-b-0">
                                <span className={`font-medium min-w-0 flex-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                                  {decodeURIComponent(key)}:
                                </span>
                                <span className={`font-mono text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                                  {decodeURIComponent(value || '')}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Response Information */}
                <div className={`p-8 rounded-2xl border ${theme === 'dark' ? 'bg-slate-800/50 border-slate-600' : 'bg-white/50 border-gray-200'} backdrop-blur-sm shadow-xl`}>
                  <div className="flex items-center gap-3 mb-6">
                    <FileText size={24} className={theme === 'dark' ? 'text-green-400' : 'text-green-600'} />
                    <h3 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Response Details</h3>
                  </div>

                  {/* Response Body */}
                  {selectedHistoryItem.response_body && (
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h4 className={`text-lg font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Response Body</h4>
                        <div className="flex gap-2">
                          <button
                            onClick={() => copyResponseToClipboard(selectedHistoryItem.response_body)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-colors ${
                              theme === 'dark' ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                            }`}
                          >
                              <Copy size={16} />
                              {copiedResponse ? 'Ready to paste the content' : 'Copy Response'}
                          </button>
                          <select
                            value={outputFormat}
                            onChange={(e) => setOutputFormat(e.target.value)}
                            className={`px-3 py-2 rounded-xl text-sm border ${
                              theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'
                            }`}
                          >
                            <option value="json">JSON</option>
                            <option value="plain">Plain Text</option>
                            <option value="xml">XML</option>
                            <option value="html">HTML</option>
                          </select>
                        </div>
                      </div>
                      <pre className={`p-4 rounded-xl text-sm overflow-auto border max-h-96 ${
                        theme === 'dark' ? 'bg-slate-900 text-gray-300 border-slate-600' : 'bg-gray-50 text-gray-800 border-gray-200'
                      }`}>
                        {(() => {
                          try {
                            return JSON.stringify(JSON.parse(selectedHistoryItem.response_body), null, 2);
                          } catch {
                            return selectedHistoryItem.response_body;
                          }
                        })()}
                      </pre>
                      {selectedHistoryItem.response_truncated && (
                        <div className={`mt-4 p-3 rounded-xl ${theme === 'dark' ? 'bg-yellow-900/20 border border-yellow-700/50' : 'bg-yellow-50 border border-yellow-200'}`}>
                          <div className="flex items-center gap-2">
                            <span className="text-yellow-500">⚠️</span>
                            <span className={`font-medium ${theme === 'dark' ? 'text-yellow-300' : 'text-yellow-700'}`}>
                              Response was truncated for storage (showing first 10KB)
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {!selectedHistoryItem.response_body && (
                    <div className={`text-center py-12 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      <FileText size={48} className="mx-auto mb-4 opacity-50" />
                      <p className="text-lg">No response body stored</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 justify-end relative z-20">
                <button
                  onClick={() => setSelectedHistoryItem(null)}
                  className={`px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-300 hover:scale-105 relative z-30 ${
                    theme === 'dark'
                      ? 'bg-slate-700 hover:bg-slate-600 text-white shadow-xl'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-900 shadow-xl'
                  }`}
                  style={{ pointerEvents: 'auto' }}
                >
                  Back to History
                </button>
                <button
                  onClick={() => {
                    // Load this request into the main form
                    setUrl(selectedHistoryItem.url || '');
                    setMethod(selectedHistoryItem.method || 'GET');
                    setHeaders(typeof selectedHistoryItem.headers === 'string' ? selectedHistoryItem.headers : '');
                    setBody(selectedHistoryItem.body || '');
                    setParams('');
                    setResponse(null);
                    setSelectedHistoryItem(null);
                    setCurrentView('app');
                  }}
                  className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-lg rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 hover:scale-105 shadow-2xl hover:shadow-blue-500/25 relative z-30"
                  style={{ pointerEvents: 'auto' }}
                >
                  Load & Edit Request
                </button>
              </div>
            </div>
          ) : (
            /* History list view */
            <div className="space-y-6">
              {/* Search and Filter Bar */}
              <div className={`p-6 rounded-2xl border ${theme === 'dark' ? 'bg-slate-800/50 border-slate-600' : 'bg-white/50 border-gray-200'} backdrop-blur-sm shadow-xl`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <input
                      type="text"
                      placeholder="Search requests..."
                      className={`px-4 py-3 rounded-xl border ${
                        theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                      } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    />
                    <select className={`px-4 py-3 rounded-xl border ${
                      theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'
                    }`}>
                      <option>All Methods</option>
                      <option>GET</option>
                      <option>POST</option>
                      <option>PUT</option>
                      <option>DELETE</option>
                    </select>
                  </div>
                  <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    {requestHistory.length} requests
                  </div>
                </div>
              </div>

              {/* History Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {requestHistory.map((item: any) => (
                  <div
                    key={item.id}
                    onClick={() => setSelectedHistoryItem(item)}
                    className={`p-6 rounded-2xl border cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-xl ${
                      theme === 'dark'
                        ? 'bg-slate-800/50 border-slate-600 hover:bg-slate-700/50 hover:border-slate-500'
                        : 'bg-white/50 border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                    } backdrop-blur-sm shadow-lg`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className={`px-3 py-1 rounded-lg text-sm font-medium ${
                        item.method === 'GET' ? 'bg-blue-500 text-white' :
                        item.method === 'POST' ? 'bg-green-500 text-white' :
                        item.method === 'PUT' ? 'bg-yellow-500 text-white' :
                        item.method === 'DELETE' ? 'bg-red-500 text-white' :
                        'bg-gray-500 text-white'
                      }`}>
                        {item.method}
                      </span>
                      <div className={`flex items-center gap-2 text-sm ${
                        item.response_status >= 200 && item.response_status < 300 ? 'text-green-500' : 'text-red-500'
                      }`}>
                        <CheckCircle size={16} />
                        <span className="font-medium">{item.response_status}</span>
                      </div>
                    </div>

                    <h3 className={`font-semibold mb-3 text-lg leading-tight ${theme === 'dark' ? 'text-white' : 'text-gray-900'} line-clamp-2`}>
                      {item.url}
                    </h3>

                    <div className="flex items-center justify-between text-sm">
                      <span className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        {new Date(item.created_at).toLocaleDateString()}
                      </span>
                      {item.response_time && (
                        <span className={`text-xs font-medium ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                          {item.response_time}ms
                        </span>
                      )}
                    </div>

                    {item.response_truncated && (
                      <div className="mt-3">
                        <span className={`text-xs px-2 py-1 rounded ${theme === 'dark' ? 'bg-yellow-900/30 text-yellow-300' : 'bg-yellow-50 text-yellow-700'}`}>
                          ⚠️ Truncated
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Main API Testing App
  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gradient-to-br from-slate-900 via-blue-900 via-purple-900 to-slate-900' : 'bg-gradient-to-br from-blue-50 via-indigo-50 via-purple-50 to-blue-50'} transition-all duration-700 relative`}>
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      {/* Animated Background Orbs */}
      <div className="absolute top-20 left-20 w-72 h-72 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-gradient-to-r from-purple-400/15 to-pink-400/15 rounded-full blur-3xl animate-pulse delay-1000" />

      {/* Top Header */}
      <header className={`${theme === 'dark' ? 'bg-slate-800/80' : 'bg-white/90'} backdrop-blur-xl border-b ${theme === 'dark' ? 'border-slate-700/50 shadow-lg shadow-slate-900/20' : 'border-gray-200/50 shadow-lg shadow-gray-900/5'} px-8 py-5 relative z-10`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 p-3 rounded-2xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300 hover:scale-105`}>
              <Zap size={28} className="text-white drop-shadow-sm" />
            </div>
            <div>
              <h1 className={`text-2xl font-bold bg-gradient-to-r ${theme === 'dark' ? 'from-white to-gray-300' : 'from-gray-900 to-gray-600'} bg-clip-text text-transparent`}>API Forge</h1>
              <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} tracking-wide`}>Professional API Testing Platform</p>
            </div>
          </div>
          <div className="flex items-center gap-3 relative">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className={`group relative p-3 rounded-xl ${theme === 'dark' ? 'bg-slate-700/80 hover:bg-slate-600/80 border border-slate-600/50' : 'bg-gray-100/80 hover:bg-gray-200/80 border border-gray-200/50'} transition-all duration-300 hover:scale-105 hover:shadow-lg backdrop-blur-sm`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? (
                <Sun size={22} className="text-yellow-400 group-hover:text-yellow-300 transition-colors" />
              ) : (
                <Moon size={22} className="text-blue-600 group-hover:text-blue-700 transition-colors" />
              )}
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-yellow-500/10 to-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>

            {/* Settings Button with Dropdown */}
            <div className="relative">
              <button
                onClick={() => setSettingsOpen(!settingsOpen)}
                className={`group relative p-3 rounded-xl ${theme === 'dark' ? 'bg-slate-700/80 hover:bg-slate-600/80 border border-slate-600/50' : 'bg-gray-100/80 hover:bg-gray-200/80 border border-gray-200/50'} transition-all duration-300 hover:scale-105 hover:shadow-lg backdrop-blur-sm`}
                title="Settings"
              >
                <Settings size={22} className={`${theme === 'dark' ? 'text-gray-300 group-hover:text-white' : 'text-gray-700 group-hover:text-gray-900'} transition-colors`} />
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>

              {/* Settings Dropdown */}
              {settingsOpen && (
                <>
                  {/* Backdrop */}
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setSettingsOpen(false)}
                  />

                  {/* Dropdown Menu */}
                  <div className={`absolute right-0 top-full mt-2 w-80 ${theme === 'dark' ? 'bg-slate-800/95' : 'bg-white/95'} backdrop-blur-xl border ${theme === 'dark' ? 'border-slate-700/50' : 'border-gray-200/50'} rounded-2xl shadow-2xl z-50 p-6`}>
                    <div className="flex items-center gap-3 mb-6">
                      <Palette size={24} className={theme === 'dark' ? 'text-purple-400' : 'text-purple-600'} />
                      <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Settings</h3>
                    </div>

                    <div className="space-y-6">
                      {/* Notifications Setting */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Bell size={20} className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} />
                          <div>
                            <div className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Notifications</div>
                            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Request completion alerts</div>
                          </div>
                        </div>
                        <button
                          onClick={() => setNotifications(!notifications)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                            notifications
                              ? 'bg-blue-600'
                              : theme === 'dark' ? 'bg-slate-600' : 'bg-gray-200'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              notifications ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>

                      {/* Auto-save Setting */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Shield size={20} className={theme === 'dark' ? 'text-green-400' : 'text-green-600'} />
                          <div>
                            <div className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Auto-save</div>
                            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Automatically save requests</div>
                          </div>
                        </div>
                        <button
                          onClick={() => setAutoSave(!autoSave)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                            autoSave
                              ? 'bg-green-600'
                              : theme === 'dark' ? 'bg-slate-600' : 'bg-gray-200'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              autoSave ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>

                      {/* Theme Info */}
                      <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
                        <div className="flex items-center gap-3 mb-2">
                          <Palette size={18} className={theme === 'dark' ? 'text-purple-400' : 'text-purple-600'} />
                          <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Current Theme</span>
                        </div>
                        <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          {theme === 'dark' ? 'Dark mode with glassmorphism effects' : 'Light mode with subtle gradients'}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-3 pt-4 border-t border-gray-200/50">
                        <button
                          onClick={() => setSettingsOpen(false)}
                          className={`flex-1 px-4 py-2 rounded-xl font-medium transition-colors ${
                            theme === 'dark'
                              ? 'bg-slate-700 hover:bg-slate-600 text-white'
                              : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
                          }`}
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => setSettingsOpen(false)}
                          className="flex-1 px-4 py-2 rounded-xl font-medium bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 transition-all duration-300"
                        >
                          Save Changes
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* User Dropdown */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className={`group relative p-3 rounded-xl ${theme === 'dark' ? 'bg-slate-700/80 hover:bg-slate-600/80 border border-slate-600/50' : 'bg-gray-100/80 hover:bg-gray-200/80 border border-gray-200/50'} transition-all duration-300 hover:scale-105 hover:shadow-lg backdrop-blur-sm`}
                title="User Menu"
              >
                <User size={22} className={`${theme === 'dark' ? 'text-gray-300 group-hover:text-white' : 'text-gray-700 group-hover:text-gray-900'} transition-colors`} />
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-green-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>

              {/* User Dropdown Menu */}
              {userMenuOpen && (
                <>
                  {/* Backdrop */}
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setUserMenuOpen(false)}
                  />

                  {/* Dropdown Menu */}
                  <div className={`absolute right-0 top-full mt-2 w-64 ${theme === 'dark' ? 'bg-slate-800/95' : 'bg-white/95'} backdrop-blur-xl border ${theme === 'dark' ? 'border-slate-700/50' : 'border-gray-200/50'} rounded-2xl shadow-2xl z-50 p-4`}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`w-10 h-10 rounded-full ${theme === 'dark' ? 'bg-blue-500' : 'bg-blue-600'} flex items-center justify-center`}>
                        <User size={20} className="text-white" />
                      </div>
                      <div>
                        <div className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                          {user?.email?.split('@')[0] || 'User'}
                        </div>
                        <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          {user?.email}
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-gray-200/50 pt-3">
                      <button
                        onClick={() => {
                          handleLogout();
                          setUserMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${
                          theme === 'dark'
                            ? 'bg-red-900/20 hover:bg-red-900/30 text-red-300 hover:text-red-200'
                            : 'bg-red-50 hover:bg-red-100 text-red-700 hover:text-red-800'
                        }`}
                      >
                        <LogOut size={18} />
                        Sign Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-80px)] p-6 gap-6 overflow-y-auto">
        {/* Sidebar */}
        <div className={`${sidebarCollapsed ? 'w-20' : 'w-96'} ${theme === 'dark' ? 'bg-slate-800/40' : 'bg-white/40'} backdrop-blur-xl border ${theme === 'dark' ? 'border-slate-700/60' : 'border-gray-200/60'} rounded-3xl p-6 transition-all duration-500 shadow-2xl hover:shadow-3xl`}>
          <div className="flex items-center justify-between mb-6">
            {!sidebarCollapsed && <h2 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Workspace</h2>}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className={`group relative p-3 rounded-xl ${theme === 'dark' ? 'bg-slate-700/80 hover:bg-slate-600/80 border border-slate-600/50' : 'bg-gray-100/80 hover:bg-gray-200/80 border border-gray-200/50'} transition-all duration-300 hover:scale-105 hover:shadow-lg backdrop-blur-sm`}
            >
              {sidebarCollapsed ?
                <ChevronRight size={20} className={`${theme === 'dark' ? 'text-gray-300 group-hover:text-white' : 'text-gray-700 group-hover:text-gray-900'} transition-colors`} /> :
                <ChevronLeft size={20} className={`${theme === 'dark' ? 'text-gray-300 group-hover:text-white' : 'text-gray-700 group-hover:text-gray-900'} transition-colors`} />
              }
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </div>

          {!sidebarCollapsed && (
            <div className="space-y-6">
              <button
                onClick={() => setCurrentView('history')}
                className={`w-full text-left p-4 rounded-xl transition-all duration-200 ${
                  currentView === 'history'
                    ? `${theme === 'dark' ? 'bg-blue-600/20 border-blue-500/50' : 'bg-blue-50 border-blue-300'} border-2`
                    : `${theme === 'dark' ? 'bg-slate-700/50 hover:bg-slate-600/50' : 'bg-gray-50 hover:bg-gray-100'}`
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <History size={18} className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} />
                  <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Request History</span>
                </div>
                <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Recent API calls</div>
              </button>

              <button
                onClick={() => setShowCollectionsPanel(!showCollectionsPanel)}
                className={`w-full text-left p-4 rounded-xl transition-all duration-200 ${
                  showCollectionsPanel
                    ? `${theme === 'dark' ? 'bg-green-600/20 border-green-500/50' : 'bg-green-50 border-green-300'} border-2`
                    : `${theme === 'dark' ? 'bg-slate-700/50 hover:bg-slate-600/50' : 'bg-gray-50 hover:bg-gray-100'}`
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <Folder size={18} className={theme === 'dark' ? 'text-green-400' : 'text-green-600'} />
                  <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Collections</span>
                </div>
                <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Organized API sets</div>
              </button>


            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="flex-1 flex gap-4">
          {/* Request Form */}
          <div className={`flex-1 ${theme === 'dark' ? 'bg-slate-800/30' : 'bg-white/30'} backdrop-blur-md border ${theme === 'dark' ? 'border-slate-700' : 'border-gray-200'} rounded-2xl p-6 shadow-xl`}>
            <div className="flex items-center gap-3 mb-6">
              <Code size={24} className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} />
              <h2 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>New Request</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="md:col-span-3">
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>URL</label>
                <div className="relative group">
                  <input
                    type="text"
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                    className={`w-full p-4 border-2 ${theme === 'dark' ? 'border-slate-600/60 bg-slate-700/30 text-white placeholder-gray-400' : 'border-gray-300/60 bg-white/80 text-gray-900 placeholder-gray-500'} rounded-2xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all duration-300 backdrop-blur-sm`}
                    placeholder="https://api.example.com/endpoint"
                  />
                  <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none`} />
                  <div className={`absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 scale-x-0 group-focus-within:scale-x-100 transition-transform duration-300 origin-left`} />
                </div>
              </div>
              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Method</label>
                <select
                  value={method}
                  onChange={e => setMethod(e.target.value)}
                  aria-label="HTTP Method"
                  className={`w-full p-3 border ${theme === 'dark' ? 'border-slate-600 bg-slate-700/50 text-white hover:bg-slate-600/60' : 'border-gray-300 bg-white text-gray-900 hover:bg-gray-50'} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 cursor-pointer`}
                >
                  <option className={theme === 'dark' ? 'bg-slate-700' : 'bg-white'}>GET</option>
                  <option className={theme === 'dark' ? 'bg-slate-700' : 'bg-white'}>POST</option>
                  <option className={theme === 'dark' ? 'bg-slate-700' : 'bg-white'}>PUT</option>
                  <option className={theme === 'dark' ? 'bg-slate-700' : 'bg-white'}>DELETE</option>
                  <option className={theme === 'dark' ? 'bg-slate-700' : 'bg-white'}>PATCH</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Headers</label>
                <textarea
                  value={headers}
                  onChange={e => setHeaders(e.target.value)}
                  className={`w-full p-3 border ${theme === 'dark' ? 'border-slate-600 bg-slate-700/50 text-white placeholder-gray-400' : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500'} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none`}
                  rows={4}
                  placeholder="Content-Type: application/json&#10;Authorization: Bearer token"
                />
              </div>
              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Query Parameters</label>
                <textarea
                  value={params}
                  onChange={e => setParams(e.target.value)}
                  className={`w-full p-3 border ${theme === 'dark' ? 'border-slate-600 bg-slate-700/50 text-white placeholder-gray-400' : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500'} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none`}
                  rows={4}
                  placeholder="key=value&key2=value2"
                />
              </div>
            </div>

            <div className="mb-6">
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Request Body</label>
              <textarea
                value={body}
                onChange={e => setBody(e.target.value)}
                className={`w-full p-3 border ${theme === 'dark' ? 'border-slate-600 bg-slate-700/50 text-white placeholder-gray-400' : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500'} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none`}
                rows={6}
                placeholder='{"key": "value", "data": {"nested": true}}'
              />
            </div>

            <div className="mt-8 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={handleSend}
                  disabled={loading}
                  className={`w-full flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-bold text-white transition-all duration-300 ${
                    loading
                      ? 'bg-gray-600 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl'
                  }`}
                >
                  {loading ? (
                    <>
                      <Clock size={20} className="animate-spin" />
                      <span>Sending Request...</span>
                    </>
                  ) : (
                    <>
                      <Send size={20} />
                      <span>Send Request</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => setShowSaveToCollection(true)}
                  disabled={!url.trim()}
                  className={`w-full flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-semibold text-white transition-all duration-300 ${
                    !url.trim()
                      ? 'bg-gray-600 cursor-not-allowed'
                      : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl'
                  }`}
                >
                  <Folder size={20} />
                  <span>Save to Collection</span>
                </button>
              </div>

              {/* Save to History Button - only show when auto-save is off and there's a response */}
              {!autoSave && response && !response.error && (
                <button
                  onClick={handleSaveToHistory}
                  className={`group relative w-full flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-semibold text-white transition-all duration-500 transform overflow-hidden bg-gradient-to-r from-green-600 via-emerald-600 to-green-700 hover:from-green-700 hover:via-emerald-700 hover:to-green-800 hover:scale-[1.02] shadow-2xl hover:shadow-green-500/25`}
                >
                  {/* Animated background effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />

                  {/* Button content */}
                  <div className="relative z-10 flex items-center gap-3">
                    <History size={20} className="group-hover:scale-110 transition-transform duration-300" />
                    <span className="text-base tracking-wide">Save to History</span>
                  </div>

                  {/* Glow effect */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-green-400 to-emerald-400 opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-300" />
                </button>
              )}
            </div>
          </div>

          {/* Response Panel */}
          <div className={`w-96 ${theme === 'dark' ? 'bg-slate-800/30' : 'bg-white/30'} backdrop-blur-md border ${theme === 'dark' ? 'border-slate-700' : 'border-gray-200'} rounded-2xl p-6 shadow-xl`}>
            <div className="flex items-center gap-3 mb-6">
              <FileText size={24} className={theme === 'dark' ? 'text-green-400' : 'text-green-600'} />
              <h2 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Response</h2>
            </div>

            {response && (
              <div className="space-y-4">
                {response.error ? (
                  <div className={`flex items-center gap-3 p-4 rounded-xl border ${theme === 'dark' ? 'bg-red-900/20 border-red-700 text-red-300' : 'bg-red-50 border-red-200 text-red-700'}`}>
                    <XCircle size={20} />
                    <span className="font-medium">Error: {response.error}</span>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div className={`p-3 rounded-xl border ${theme === 'dark' ? 'bg-green-900/20 border-green-700 text-green-300' : 'bg-green-50 border-green-200 text-green-700'}`}>
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle size={16} />
                          <span className="font-medium">Status: {response.status}</span>
                        </div>
                      </div>
                      <div className={`p-3 rounded-xl border ${theme === 'dark' ? 'bg-blue-900/20 border-blue-700 text-blue-300' : 'bg-blue-50 border-blue-200 text-blue-700'}`}>
                        <div className="flex items-center gap-2 text-sm">
                          <Clock size={16} />
                          <span className="font-medium">{response.time}ms</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-b border-gray-300 mb-4">
                      <div className="flex">
                        <button
                          onClick={() => setActiveTab('headers')}
                          className={`flex-1 py-2 px-4 text-center font-medium transition-colors ${
                            activeTab === 'headers'
                              ? `${theme === 'dark' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-blue-600 border-b-2 border-blue-600'}`
                              : `${theme === 'dark' ? 'text-gray-400 hover:text-gray-300' : 'text-gray-600 hover:text-gray-700'}`
                          }`}
                        >
                          Headers
                        </button>
                        <button
                          onClick={() => setActiveTab('body')}
                          className={`flex-1 py-2 px-4 text-center font-medium transition-colors ${
                            activeTab === 'body'
                              ? `${theme === 'dark' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-blue-600 border-b-2 border-blue-600'}`
                              : `${theme === 'dark' ? 'text-gray-400 hover:text-gray-300' : 'text-gray-600 hover:text-gray-700'}`
                          }`}
                        >
                          Body
                        </button>
                      </div>
                    </div>

                    {activeTab === 'headers' && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Response Headers</h3>
                          <button
                            onClick={() => copyToClipboard(JSON.stringify(response.headers, null, 2))}
                            className={`flex items-center gap-1 px-3 py-1 rounded-lg text-sm transition-colors ${
                              theme === 'dark' ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                            }`}
                          >
                            <Copy size={14} />
                            {copied ? 'Copied!' : 'Copy'}
                          </button>
                        </div>
                        <pre className={`p-4 rounded-xl text-sm overflow-auto border ${
                          theme === 'dark' ? 'bg-slate-900 text-gray-300 border-slate-600' : 'bg-gray-50 text-gray-800 border-gray-200'
                        }`}>
                          {JSON.stringify(response.headers, null, 2)}
                        </pre>
                      </div>
                    )}

                    {activeTab === 'body' && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Response Body</h3>
                          <div className="flex gap-2">
                            <select
                              value={outputFormat}
                              onChange={(e) => setOutputFormat(e.target.value)}
                              className={`px-3 py-2 rounded-xl text-sm border ${
                                theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'
                              }`}
                            >
                              <option value="json">JSON</option>
                              <option value="plain">Plain Text</option>
                              <option value="xml">XML</option>
                              <option value="html">HTML</option>
                            </select>
                            <button
                              onClick={() => copyToClipboard(
                                outputFormat === 'json' ? prettyBody :
                                response?.body || ''
                              )}
                              className={`flex items-center gap-1 px-3 py-1 rounded-lg text-sm transition-colors ${
                                theme === 'dark' ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                              }`}
                            >
                              <Copy size={14} />
                              {copied ? 'Copied!' : 'Copy'}
                            </button>
                          </div>
                        </div>
                        <pre className={`p-4 rounded-xl text-sm overflow-auto border ${
                          theme === 'dark' ? 'bg-slate-900 text-gray-300 border-slate-600' : 'bg-gray-50 text-gray-800 border-gray-200'
                        }`}>
                          {(() => {
                            if (!response?.body) return '';

                            if (outputFormat === 'json') {
                              return prettyBody;
                            } else if (outputFormat === 'plain') {
                              return response.body;
                            } else if (outputFormat === 'xml') {
                              // Try to format XML if it looks like XML
                              const content = response.body;
                              if (content && content.includes('<') && content.includes('>')) {
                                // Simple XML formatting - you might want to use a proper XML formatter
                                return content.replace(/></g, '>\n<').replace(/>\s+</g, '>\n<');
                              }
                              return content;
                            } else if (outputFormat === 'html') {
                              // Return HTML as-is for now - you might want to escape it or use a proper HTML formatter
                              return response.body;
                            }
                            // Default to JSON
                            return prettyBody;
                          })()}
                        </pre>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* History Panel */}
      {showHistoryPanel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className={`w-full max-w-6xl max-h-[90vh] ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} rounded-2xl shadow-2xl overflow-hidden`}>
            <div className="flex items-center justify-between p-6 border-b border-gray-200/50">
              <h2 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {selectedHistoryItem ? 'Request Details' : 'Request History'}
              </h2>
              <div className="flex items-center gap-3">
                {selectedHistoryItem && (
                  <button
                    onClick={() => setSelectedHistoryItem(null)}
                    className={`p-2 rounded-xl ${theme === 'dark' ? 'hover:bg-slate-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'} transition-colors`}
                    title="Back to history"
                  >
                    ← Back
                  </button>
                )}
                <button
                  onClick={() => {
                    setShowHistoryPanel(false);
                    setSelectedHistoryItem(null);
                  }}
                  className={`p-2 rounded-xl ${theme === 'dark' ? 'hover:bg-slate-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'} transition-colors`}
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6 max-h-[75vh] overflow-y-auto">
              {requestHistory.length === 0 ? (
                <div className="text-center py-8">
                  <History size={48} className={`mx-auto mb-4 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'}`} />
                  <p className={`text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>No requests in history yet</p>
                  <p className={`text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>Start making API calls to see your history</p>
                </div>
              ) : selectedHistoryItem ? (
                /* Detailed view of selected history item */
                <div className="space-y-6">
                  {/* Request Summary */}
                  <div className={`p-6 rounded-xl border ${theme === 'dark' ? 'bg-slate-700/50 border-slate-600' : 'bg-gray-50 border-gray-200'}`}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded text-sm font-medium ${
                          selectedHistoryItem.method === 'GET' ? 'bg-blue-500 text-white' :
                          selectedHistoryItem.method === 'POST' ? 'bg-green-500 text-white' :
                          selectedHistoryItem.method === 'PUT' ? 'bg-yellow-500 text-white' :
                          selectedHistoryItem.method === 'DELETE' ? 'bg-red-500 text-white' :
                          'bg-gray-500 text-white'
                        }`}>
                          {selectedHistoryItem.method}
                        </span>
                        <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                          {selectedHistoryItem.url}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span className={`flex items-center gap-1 ${selectedHistoryItem.response_status >= 200 && selectedHistoryItem.response_status < 300 ? 'text-green-500' : 'text-red-500'}`}>
                          <CheckCircle size={16} />
                          {selectedHistoryItem.response_status}
                        </span>
                        <span className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          {new Date(selectedHistoryItem.created_at).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {selectedHistoryItem.response_time && (
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Response time: {selectedHistoryItem.response_time}ms
                      </div>
                    )}
                  </div>

                  {/* Request Details */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Request Information */}
                    <div className={`p-6 rounded-xl border ${theme === 'dark' ? 'bg-slate-700/50 border-slate-600' : 'bg-gray-50 border-gray-200'}`}>
                      <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Request Details</h3>

                      {/* Headers */}
                      {selectedHistoryItem.headers && (
                        <div className="mb-4">
                          <h4 className={`text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Headers</h4>
                          <pre className={`p-3 rounded text-xs overflow-auto border ${
                            theme === 'dark' ? 'bg-slate-800 text-gray-300 border-slate-600' : 'bg-gray-100 text-gray-800 border-gray-300'
                          }`}>
                            {typeof selectedHistoryItem.headers === 'string'
                              ? selectedHistoryItem.headers
                              : JSON.stringify(selectedHistoryItem.headers, null, 2)
                            }
                          </pre>
                        </div>
                      )}

                      {/* Request Body */}
                      {selectedHistoryItem.body && (
                        <div className="mb-4">
                          <h4 className={`text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Request Body</h4>
                          <pre className={`p-3 rounded text-xs overflow-auto border ${
                            theme === 'dark' ? 'bg-slate-800 text-gray-300 border-slate-600' : 'bg-gray-100 text-gray-800 border-gray-300'
                          }`}>
                            {selectedHistoryItem.body}
                          </pre>
                        </div>
                      )}

                      {/* Query Parameters */}
                      {selectedHistoryItem.url && selectedHistoryItem.url.includes('?') && (
                        <div>
                          <h4 className={`text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Query Parameters</h4>
                          <div className={`p-3 rounded text-xs border ${
                            theme === 'dark' ? 'bg-slate-800 text-gray-300 border-slate-600' : 'bg-gray-100 text-gray-800 border-gray-300'
                          }`}>
                            {selectedHistoryItem.url.split('?')[1]?.split('&').map((param: string) => {
                              const [key, value] = param.split('=');
                              return (
                                <div key={key} className="flex">
                                  <span className="font-medium">{decodeURIComponent(key)}:</span>
                                  <span className="ml-2">{decodeURIComponent(value || '')}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Response Information */}
                    <div className={`p-6 rounded-xl border ${theme === 'dark' ? 'bg-slate-700/50 border-slate-600' : 'bg-gray-50 border-gray-200'}`}>
                      <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Response Details</h3>

                      {/* Response Body */}
                      {selectedHistoryItem.response_body && (
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <h4 className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Response Body</h4>
                            <button
                              onClick={() => copyToClipboard(selectedHistoryItem.response_body)}
                              className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs transition-colors ${
                                theme === 'dark' ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                              }`}
                            >
                              <Copy size={12} />
                              Copy
                            </button>
                          </div>
                          <pre className={`p-3 rounded text-xs overflow-auto border max-h-96 ${
                            theme === 'dark' ? 'bg-slate-800 text-gray-300 border-slate-600' : 'bg-gray-100 text-gray-800 border-gray-300'
                          }`}>
                            {(() => {
                              if (outputFormat === 'json') {
                                try {
                                  return JSON.stringify(JSON.parse(selectedHistoryItem.response_body), null, 2);
                                } catch {
                                  return selectedHistoryItem.response_body;
                                }
                              } else if (outputFormat === 'plain') {
                                return selectedHistoryItem.response_body;
                              } else if (outputFormat === 'xml') {
                                // Try to format XML if it looks like XML
                                const content = selectedHistoryItem.response_body;
                                if (content && content.includes('<') && content.includes('>')) {
                                  // Simple XML formatting - you might want to use a proper XML formatter
                                  return content.replace(/></g, '>\n<').replace(/>\s+</g, '>\n<');
                                }
                                return content;
                              } else if (outputFormat === 'html') {
                                // Return HTML as-is for now - you might want to escape it or use a proper HTML formatter
                                return selectedHistoryItem.response_body;
                              }
                              // Default to JSON
                              try {
                                return JSON.stringify(JSON.parse(selectedHistoryItem.response_body), null, 2);
                              } catch {
                                return selectedHistoryItem.response_body;
                              }
                            })()}
                          </pre>
                          {selectedHistoryItem.response_truncated && (
                            <div className={`mt-2 text-xs ${theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'}`}>
                              ⚠️ Response was truncated for storage (showing first 10KB)
                            </div>
                          )}
                        </div>
                      )}

                      {!selectedHistoryItem.response_body && (
                        <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          No response body stored
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 justify-end">
                    <button
                      onClick={() => {
                        // Load this request into the main form
                        setUrl(selectedHistoryItem.url || '');
                        setMethod(selectedHistoryItem.method || 'GET');
                        setHeaders(typeof selectedHistoryItem.headers === 'string' ? selectedHistoryItem.headers : '');
                        setBody(selectedHistoryItem.body || '');
                        setParams('');
                        setResponse(null);
                        setShowHistoryPanel(false);
                        setSelectedHistoryItem(null);
                      }}
                      className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 font-medium"
                    >
                      Load Request
                    </button>
                  </div>
                </div>
              ) : (
                /* History list view */
                <div className="space-y-4">
                  {requestHistory.map((item: any) => (
                    <div
                      key={item.id}
                      onClick={() => setSelectedHistoryItem(item)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 hover:scale-[1.02] ${
                        theme === 'dark'
                          ? 'bg-slate-700/50 border-slate-600 hover:bg-slate-600/50 hover:border-slate-500'
                          : 'bg-gray-50 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            item.method === 'GET' ? 'bg-blue-500 text-white' :
                            item.method === 'POST' ? 'bg-green-500 text-white' :
                            item.method === 'PUT' ? 'bg-yellow-500 text-white' :
                            item.method === 'DELETE' ? 'bg-red-500 text-white' :
                            'bg-gray-500 text-white'
                          }`}>
                            {item.method}
                          </span>
                          <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'} truncate max-w-md`}>
                            {item.url}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <span className={item.response_status >= 200 && item.response_status < 300 ? 'text-green-500' : 'text-red-500'}>
                            {item.response_status}
                          </span>
                          <span className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            {new Date(item.created_at).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      {item.response_time && (
                        <div className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          Response time: {item.response_time}ms
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Collections Panel */}
      {showCollectionsPanel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className={`w-full max-w-4xl max-h-[80vh] ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} rounded-2xl shadow-2xl overflow-hidden`}>
            <div className="flex items-center justify-between p-6 border-b border-gray-200/50">
              <div className="flex items-center gap-4">
                <h2 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Collections</h2>
                <button
                  onClick={() => setShowCreateCollection(true)}
                  className="px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:from-green-700 hover:to-green-800 transition-all duration-300 text-sm font-medium"
                >
                  + New Collection
                </button>
              </div>
              <button
                onClick={() => setShowCollectionsPanel(false)}
                className={`p-2 rounded-xl ${theme === 'dark' ? 'hover:bg-slate-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'} transition-colors`}
              >
                ✕
              </button>
            </div>

            <div className="p-6 max-h-[60vh] overflow-y-auto">
              {collections.length === 0 ? (
                <div className="text-center py-8">
                  <Folder size={48} className={`mx-auto mb-4 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'}`} />
                  <p className={`text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>No collections yet</p>
                  <p className={`text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>Create your first collection to organize your API requests</p>
                </div>
              ) : selectedCollection ? (
                /* View requests in selected collection */
                <div className="space-y-6">
                  <div className="flex items-center gap-4 mb-6">
                    <button
                      onClick={() => {
                        setSelectedCollection(null);
                        setCollectionRequests([]);
                      }}
                      className={`p-2 rounded-xl ${theme === 'dark' ? 'hover:bg-slate-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'} transition-colors`}
                      title="Back to collections"
                    >
                      ← Back to Collections
                    </button>
                    <div>
                      <h3 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{selectedCollection.name}</h3>
                      {selectedCollection.description && (
                        <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>{selectedCollection.description}</p>
                      )}
                    </div>
                  </div>

                  {collectionRequests.length === 0 ? (
                    <div className="text-center py-12">
                      <Folder size={64} className={`mx-auto mb-4 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'}`} />
                      <h3 className={`text-lg font-medium mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>No requests in this collection</h3>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Save some API requests to this collection to get started</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {collectionRequests.map((request: any) => (
                        <div
                          key={request.id}
                          className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 hover:scale-[1.02] ${
                            theme === 'dark'
                              ? 'bg-slate-700/50 border-slate-600 hover:bg-slate-600/50 hover:border-slate-500'
                              : 'bg-gray-50 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                          }`}
                          onClick={() => loadCollectionRequest(request)}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <span className={`px-3 py-1 rounded text-sm font-medium ${
                              request.method === 'GET' ? 'bg-blue-500 text-white' :
                              request.method === 'POST' ? 'bg-green-500 text-white' :
                              request.method === 'PUT' ? 'bg-yellow-500 text-white' :
                              request.method === 'DELETE' ? 'bg-red-500 text-white' :
                              'bg-gray-500 text-white'
                            }`}>
                              {request.method}
                            </span>
                            <span className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                              {new Date(request.created_at).toLocaleDateString()}
                            </span>
                          </div>

                          <h4 className={`font-medium mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            {request.name}
                          </h4>

                          <p className={`text-sm truncate ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            {request.url}
                          </p>

                          <div className="mt-3 flex justify-end">
                            <span className={`text-xs px-2 py-1 rounded ${theme === 'dark' ? 'bg-purple-900/30 text-purple-300' : 'bg-purple-50 text-purple-700'}`}>
                              Click to load
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {collections.map((collection: any) => (
                    <div
                      key={collection.id}
                      className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 hover:scale-[1.02] ${
                        theme === 'dark'
                          ? 'bg-slate-700/50 border-slate-600 hover:bg-slate-600/50 hover:border-slate-500'
                          : 'bg-gray-50 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                      }`}
                      onClick={() => {
                        setSelectedCollection(collection);
                        fetchCollectionRequests(collection.id);
                      }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h3 className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{collection.name}</h3>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteCollection(collection.id);
                          }}
                          className={`p-1 rounded ${theme === 'dark' ? 'hover:bg-red-600/20 text-red-400' : 'hover:bg-red-50 text-red-600'} transition-colors`}
                          title="Delete collection"
                        >
                          🗑️
                        </button>
                      </div>
                      {collection.description && (
                        <p className={`text-sm mb-3 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>{collection.description}</p>
                      )}
                      <div className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                        Created {new Date(collection.created_at).toLocaleDateString()}
                      </div>

                      <div className="mt-3 flex justify-end">
                        <span className={`text-xs px-2 py-1 rounded ${theme === 'dark' ? 'bg-blue-900/30 text-blue-300' : 'bg-blue-50 text-blue-700'}`}>
                          Click to view requests
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Collection Modal */}
      {showCreateCollection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className={`w-full max-w-md ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} rounded-2xl shadow-2xl overflow-hidden`}>
            <div className="flex items-center justify-between p-6 border-b border-gray-200/50">
              <h2 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Create Collection</h2>
              <button
                onClick={() => setShowCreateCollection(false)}
                className={`p-2 rounded-xl ${theme === 'dark' ? 'hover:bg-slate-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'} transition-colors`}
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Collection Name *
                </label>
                <input
                  type="text"
                  value={newCollectionName}
                  onChange={(e) => setNewCollectionName(e.target.value)}
                  className={`w-full p-3 border rounded-xl ${theme === 'dark' ? 'border-slate-600 bg-slate-700 text-white placeholder-gray-400' : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500'} focus:outline-none focus:ring-2 focus:ring-green-500`}
                  placeholder="My API Collection"
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Description (Optional)
                </label>
                <textarea
                  value={newCollectionDescription}
                  onChange={(e) => setNewCollectionDescription(e.target.value)}
                  className={`w-full p-3 border rounded-xl ${theme === 'dark' ? 'border-slate-600 bg-slate-700 text-white placeholder-gray-400' : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500'} focus:outline-none focus:ring-2 focus:ring-green-500 resize-none`}
                  rows={3}
                  placeholder="A collection for testing user management APIs"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowCreateCollection(false)}
                  className={`flex-1 px-4 py-2 rounded-xl font-medium transition-colors ${theme === 'dark' ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-900'}`}
                >
                  Cancel
                </button>
                <button
                  onClick={createCollection}
                  disabled={!newCollectionName.trim()}
                  className="flex-1 px-4 py-2 rounded-xl font-medium bg-gradient-to-r from-green-600 to-green-700 text-white hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                >
                  Create Collection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit History Item Modal */}
      {editingHistoryItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className={`w-full max-w-2xl max-h-[90vh] ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} rounded-2xl shadow-2xl overflow-hidden`}>
            <div className="flex items-center justify-between p-6 border-b border-gray-200/50">
              <h2 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Edit Request</h2>
              <button
                onClick={() => setEditingHistoryItem(null)}
                className={`p-2 rounded-xl ${theme === 'dark' ? 'hover:bg-slate-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'} transition-colors`}
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-3">
                  <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>URL</label>
                  <input
                    type="text"
                    value={editUrl}
                    onChange={(e) => setEditUrl(e.target.value)}
                    className={`w-full p-3 border rounded-xl ${theme === 'dark' ? 'border-slate-600 bg-slate-700 text-white placeholder-gray-400' : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500'} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    placeholder="https://api.example.com/endpoint"
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Method</label>
                  <select
                    value={editMethod}
                    onChange={(e) => setEditMethod(e.target.value)}
                    className={`w-full p-3 border ${theme === 'dark' ? 'border-slate-600 bg-slate-700 text-white' : 'border-gray-300 bg-white text-gray-900'} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  >
                    <option className={theme === 'dark' ? 'bg-slate-700' : 'bg-white'}>GET</option>
                    <option className={theme === 'dark' ? 'bg-slate-700' : 'bg-white'}>POST</option>
                    <option className={theme === 'dark' ? 'bg-slate-700' : 'bg-white'}>PUT</option>
                    <option className={theme === 'dark' ? 'bg-slate-700' : 'bg-white'}>DELETE</option>
                    <option className={theme === 'dark' ? 'bg-slate-700' : 'bg-white'}>PATCH</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Headers</label>
                <textarea
                  value={editHeaders}
                  onChange={(e) => setEditHeaders(e.target.value)}
                  className={`w-full p-3 border rounded-xl ${theme === 'dark' ? 'border-slate-600 bg-slate-700 text-white placeholder-gray-400' : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500'} focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none`}
                  rows={4}
                  placeholder="Content-Type: application/json&#10;Authorization: Bearer token"
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Request Body</label>
                <textarea
                  value={editBody}
                  onChange={(e) => setEditBody(e.target.value)}
                  className={`w-full p-3 border rounded-xl ${theme === 'dark' ? 'border-slate-600 bg-slate-700 text-white placeholder-gray-400' : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500'} focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none`}
                  rows={6}
                  placeholder='{"key": "value", "data": {"nested": true}}'
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setEditingHistoryItem(null)}
                  className={`flex-1 px-4 py-2 rounded-xl font-medium transition-colors ${theme === 'dark' ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-900'}`}
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    // Here you would implement the update functionality
                    // For now, just close the modal
                    setEditingHistoryItem(null);
                  }}
                  className="flex-1 px-4 py-2 rounded-xl font-medium bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 transition-all duration-300"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Save to Collection Modal */}
      {showSaveToCollection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className={`w-full max-w-md ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} rounded-2xl shadow-2xl overflow-hidden`}>
            <div className="flex items-center justify-between p-6 border-b border-gray-200/50">
              <h2 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Save to Collection</h2>
              <button
                onClick={() => {
                  setShowSaveToCollection(false);
                  setSelectedCollectionForSave(null);
                  setRequestName('');
                }}
                className={`p-2 rounded-xl ${theme === 'dark' ? 'hover:bg-slate-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'} transition-colors`}
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Select Collection *
                </label>
                <select
                  value={selectedCollectionForSave?.id || ''}
                  onChange={(e) => {
                    const collection = collections.find(c => c.id === e.target.value);
                    setSelectedCollectionForSave(collection || null);
                  }}
                  className={`w-full p-3 border rounded-xl ${theme === 'dark' ? 'border-slate-600 bg-slate-700 text-white' : 'border-gray-300 bg-white text-gray-900'} focus:outline-none focus:ring-2 focus:ring-purple-500`}
                >
                  <option value="">Choose a collection...</option>
                  {collections.map((collection: any) => (
                    <option key={collection.id} value={collection.id}>
                      {collection.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Request Name *
                </label>
                <input
                  type="text"
                  value={requestName}
                  onChange={(e) => setRequestName(e.target.value)}
                  className={`w-full p-3 border rounded-xl ${theme === 'dark' ? 'border-slate-600 bg-slate-700 text-white placeholder-gray-400' : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500'} focus:outline-none focus:ring-2 focus:ring-purple-500`}
                  placeholder="e.g., Get User Profile, Create Post, etc."
                />
              </div>

              {/* Preview of what will be saved */}
              <div className={`p-4 rounded-xl ${theme === 'dark' ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
                <h3 className={`text-sm font-medium mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Request Preview:</h3>
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      method === 'GET' ? 'bg-blue-500 text-white' :
                      method === 'POST' ? 'bg-green-500 text-white' :
                      method === 'PUT' ? 'bg-yellow-500 text-white' :
                      method === 'DELETE' ? 'bg-red-500 text-white' :
                      'bg-gray-500 text-white'
                    }`}>
                      {method}
                    </span>
                    <span className={`truncate ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      {url || 'No URL specified'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setShowSaveToCollection(false);
                    setSelectedCollectionForSave(null);
                    setRequestName('');
                  }}
                  className={`flex-1 px-4 py-2 rounded-xl font-medium transition-colors ${theme === 'dark' ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-900'}`}
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    if (!selectedCollectionForSave || !requestName.trim()) {
                      return;
                    }

                    try {
                      const fullUrl = params ? `${url}?${params}` : url;
                      await fetch('http://localhost:3000/collections/' + selectedCollectionForSave.id + '/requests', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          user_id: user?.id,
                          url: fullUrl,
                          method,
                          headers: parseHeaders(headers),
                          body,
                          name: requestName.trim()
                        }),
                      });

                      setShowSaveToCollection(false);
                      setSelectedCollectionForSave(null);
                      setRequestName('');
                    } catch (error) {
                      console.error('Failed to save to collection:', error);
                    }
                  }}
                  disabled={!selectedCollectionForSave || !requestName.trim()}
                  className="flex-1 px-4 py-2 rounded-xl font-medium bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                >
                  Save to Collection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Demo Modal */}
      {showDemo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className={`w-full max-w-5xl max-h-[90vh] ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} rounded-2xl shadow-2xl overflow-hidden`}>
            <div className="flex items-center justify-between p-6 border-b border-gray-200/50">
              <div className="flex items-center gap-3">
                <Play size={24} className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} />
                <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>API Forge Demo</h2>
              </div>
              <button
                onClick={() => setShowDemo(false)}
                className={`p-2 rounded-xl ${theme === 'dark' ? 'hover:bg-slate-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'} transition-colors`}
              >
                ✕
              </button>
            </div>

            <div className="p-8 max-h-[70vh] overflow-y-auto">
              <div className="space-y-8">
                {/* Introduction */}
                <div className="text-center">
                  <h3 className={`text-3xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    How API Forge Works
                  </h3>
                  <p className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} max-w-3xl mx-auto`}>
                    Follow this step-by-step guide to understand how to use API Forge for testing your APIs effectively.
                  </p>
                </div>

                {/* Step 1 */}
                <div className={`p-8 rounded-2xl border ${theme === 'dark' ? 'bg-slate-700/30 border-slate-600' : 'bg-blue-50 border-blue-200'}`}>
                  <div className="flex items-start gap-6">
                    <div className={`w-12 h-12 rounded-full ${theme === 'dark' ? 'bg-blue-600' : 'bg-blue-600'} flex items-center justify-center flex-shrink-0`}>
                      <span className="text-white font-bold text-xl">1</span>
                    </div>
                    <div className="flex-1">
                      <h4 className={`text-2xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Enter Your API Endpoint</h4>
                      <p className={`text-lg mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        Start by entering the URL of the API endpoint you want to test. API Forge supports all standard HTTP methods including GET, POST, PUT, DELETE, and PATCH.
                      </p>
                      {/* Mock Dashboard Image */}
                      <div className={`p-6 rounded-xl border ${theme === 'dark' ? 'bg-slate-800 border-slate-600' : 'bg-gray-100 border-gray-300'}`}>
                        <div className="flex items-center gap-4 mb-4">
                          <div className={`px-3 py-1 rounded text-sm font-medium ${theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-600 text-white'}`}>GET</div>
                          <div className={`flex-1 h-10 rounded-lg ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'} border ${theme === 'dark' ? 'border-slate-600' : 'border-gray-300'}`}></div>
                        </div>
                        <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} text-center`}>URL Input Field</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 2 */}
                <div className={`p-8 rounded-2xl border ${theme === 'dark' ? 'bg-slate-700/30 border-slate-600' : 'bg-green-50 border-green-200'}`}>
                  <div className="flex items-start gap-6">
                    <div className={`w-12 h-12 rounded-full ${theme === 'dark' ? 'bg-green-600' : 'bg-green-600'} flex items-center justify-center flex-shrink-0`}>
                      <span className="text-white font-bold text-xl">2</span>
                    </div>
                    <div className="flex-1">
                      <h4 className={`text-2xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Configure Headers & Body</h4>
                      <p className={`text-lg mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        Add custom headers like Authorization tokens, Content-Type, and other required headers. For POST/PUT requests, include your JSON payload in the request body.
                      </p>
                      {/* Mock Headers & Body */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-slate-800 border-slate-600' : 'bg-gray-100 border-gray-300'}`}>
                          <h5 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Headers</h5>
                          <div className={`h-20 rounded ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`}></div>
                        </div>
                        <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-slate-800 border-slate-600' : 'bg-gray-100 border-gray-300'}`}>
                          <h5 className={`font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Request Body</h5>
                          <div className={`h-20 rounded ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 3 */}
                <div className={`p-8 rounded-2xl border ${theme === 'dark' ? 'bg-slate-700/30 border-slate-600' : 'bg-purple-50 border-purple-200'}`}>
                  <div className="flex items-start gap-6">
                    <div className={`w-12 h-12 rounded-full ${theme === 'dark' ? 'bg-purple-600' : 'bg-purple-600'} flex items-center justify-center flex-shrink-0`}>
                      <span className="text-white font-bold text-xl">3</span>
                    </div>
                    <div className="flex-1">
                      <h4 className={`text-2xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Send Request & View Response</h4>
                      <p className={`text-lg mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        Click "Send Request" to execute your API call. Instantly view the response status, headers, and formatted JSON data. API Forge provides real-time response times and detailed error information.
                      </p>
                      {/* Mock Response Panel */}
                      <div className={`p-6 rounded-xl border ${theme === 'dark' ? 'bg-slate-800 border-slate-600' : 'bg-gray-100 border-gray-300'}`}>
                        <div className="flex items-center gap-4 mb-4">
                          <div className={`px-3 py-1 rounded text-sm font-medium ${theme === 'dark' ? 'bg-green-600 text-white' : 'bg-green-600 text-white'}`}>200 OK</div>
                          <div className={`px-3 py-1 rounded text-sm ${theme === 'dark' ? 'bg-blue-900/30 text-blue-300' : 'bg-blue-50 text-blue-700'}`}>150ms</div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className={`p-3 rounded ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`}>
                            <h6 className={`text-sm font-medium mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Response Headers</h6>
                            <div className={`h-16 rounded ${theme === 'dark' ? 'bg-slate-600' : 'bg-gray-300'}`}></div>
                          </div>
                          <div className={`p-3 rounded ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`}>
                            <h6 className={`text-sm font-medium mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Response Body</h6>
                            <div className={`h-16 rounded ${theme === 'dark' ? 'bg-slate-600' : 'bg-gray-300'}`}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 4 */}
                <div className={`p-8 rounded-2xl border ${theme === 'dark' ? 'bg-slate-700/30 border-slate-600' : 'bg-orange-50 border-orange-200'}`}>
                  <div className="flex items-start gap-6">
                    <div className={`w-12 h-12 rounded-full ${theme === 'dark' ? 'bg-orange-600' : 'bg-orange-600'} flex items-center justify-center flex-shrink-0`}>
                      <span className="text-white font-bold text-xl">4</span>
                    </div>
                    <div className="flex-1">
                      <h4 className={`text-2xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Organize with Collections</h4>
                      <p className={`text-lg mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        Save your API requests to organized collections for easy access and team collaboration. Group related endpoints together and share them with your development team.
                      </p>
                      {/* Mock Collections */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-slate-800 border-slate-600' : 'bg-gray-100 border-gray-300'}`}>
                            <div className={`w-8 h-8 rounded ${theme === 'dark' ? 'bg-blue-600' : 'bg-blue-600'} mb-2`}></div>
                            <div className={`h-3 rounded mb-1 ${theme === 'dark' ? 'bg-slate-600' : 'bg-gray-300'}`}></div>
                            <div className={`h-2 rounded ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`}></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 5 */}
                <div className={`p-8 rounded-2xl border ${theme === 'dark' ? 'bg-slate-700/30 border-slate-600' : 'bg-indigo-50 border-indigo-200'}`}>
                  <div className="flex items-start gap-6">
                    <div className={`w-12 h-12 rounded-full ${theme === 'dark' ? 'bg-indigo-600' : 'bg-indigo-600'} flex items-center justify-center flex-shrink-0`}>
                      <span className="text-white font-bold text-xl">5</span>
                    </div>
                    <div className="flex-1">
                      <h4 className={`text-2xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Review Request History</h4>
                      <p className={`text-lg mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        Access your complete request history with detailed logs, response times, and the ability to re-run previous requests. Perfect for debugging and monitoring API performance.
                      </p>
                      {/* Mock History */}
                      <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-slate-800 border-slate-600' : 'bg-gray-100 border-gray-300'}`}>
                        <div className="space-y-3">
                          {[1, 2, 3].map((i) => (
                            <div key={i} className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'} flex items-center justify-between`}>
                              <div className="flex items-center gap-3">
                                <div className={`px-2 py-1 rounded text-xs font-medium ${theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-600 text-white'}`}>GET</div>
                                <div className={`h-3 w-32 rounded ${theme === 'dark' ? 'bg-slate-600' : 'bg-gray-400'}`}></div>
                              </div>
                              <div className={`px-2 py-1 rounded text-xs ${theme === 'dark' ? 'bg-green-900/30 text-green-300' : 'bg-green-50 text-green-700'}`}>200</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* CTA */}
                <div className="text-center pt-8">
                  <button
                    onClick={() => {
                      setShowDemo(false);
                      setCurrentView('app');
                    }}
                    className="px-8 py-4 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white font-bold text-lg rounded-2xl hover:from-blue-700 hover:via-purple-700 hover:to-indigo-700 transition-all duration-300 hover:scale-105 shadow-2xl hover:shadow-blue-500/25"
                  >
                    Start Using API Forge
                  </button>
                  <p className={`text-sm mt-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Ready to test your first API? Click above to launch the application.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App
