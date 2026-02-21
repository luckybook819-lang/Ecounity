import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import { 
  Leaf, 
  Users, 
  MapPin, 
  Trophy, 
  User, 
  Bell, 
  PlusCircle, 
  MessageSquare, 
  CheckCircle, 
  Clock, 
  Trash2, 
  ChevronRight,
  Camera,
  LogOut,
  Menu,
  X,
  Search,
  Award,
  Calendar,
  BarChart3
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, formatDate, formatPoints } from './lib/utils';

// --- Types ---
interface UserProfile {
  id: number;
  name: string;
  email: string;
  college: string;
  role: string;
  points: number;
  avatar: string;
  bio: string;
  hours_contributed: number;
}

interface Campaign {
  id: number;
  title: string;
  description: string;
  area_type: string;
  location_lat: number;
  location_lng: number;
  location_name: string;
  start_date: string;
  end_date: string;
  duration: number;
  target_volunteers: number;
  organizer_id: number;
  organizer_name: string;
  organizer_avatar?: string;
  status: string;
  banner: string;
  volunteer_count: number;
}

// --- Components ---

const Navbar = ({ user, notifications, onLogout }: { user: UserProfile | null, notifications: any[], onLogout: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <nav className="bg-white border-b border-emerald-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <div className="bg-emerald-600 p-1.5 rounded-lg">
                <Leaf className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-emerald-900 tracking-tight">EcoUnity</span>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-8">
            <Link to="/campaigns" className="text-gray-600 hover:text-emerald-600 font-medium transition-colors">Campaigns</Link>
            <Link to="/leaderboard" className="text-gray-600 hover:text-emerald-600 font-medium transition-colors">Leaderboard</Link>
            <Link to="/forum" className="text-gray-600 hover:text-emerald-600 font-medium transition-colors">Community</Link>
            {user?.role === 'admin' && (
              <Link to="/admin" className="text-emerald-600 font-bold transition-colors flex items-center gap-1">
                <BarChart3 className="w-4 h-4" /> Admin
              </Link>
            )}
            
            <div className="flex items-center space-x-4 border-l pl-8 border-emerald-100">
              {user ? (
                <>
                  <Link to="/notifications" className="relative p-2 text-gray-400 hover:text-emerald-600 transition-colors">
                    <Bell className="w-6 h-6" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white">
                        {unreadCount}
                      </span>
                    )}
                  </Link>
                  <Link to="/profile" className="flex items-center gap-3 group">
                    <div className="text-right hidden lg:block">
                      <p className="text-sm font-semibold text-gray-900 group-hover:text-emerald-600 transition-colors">{user.name}</p>
                      <p className="text-xs text-emerald-600 font-medium">{formatPoints(user.points)} pts</p>
                    </div>
                    <img 
                      src={user.avatar} 
                      alt="Avatar" 
                      className="w-10 h-10 rounded-full border-2 border-emerald-100 group-hover:border-emerald-500 transition-all"
                    />
                  </Link>
                  <button 
                    onClick={onLogout}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </>
              ) : (
                <Link to="/login" className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-emerald-700 transition-all">
                  Sign In
                </Link>
              )}
            </div>
          </div>

          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="p-2 text-gray-600">
              {isOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-emerald-50 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-2">
              <Link to="/campaigns" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-600">Campaigns</Link>
              <Link to="/leaderboard" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-600">Leaderboard</Link>
              <Link to="/forum" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-600">Community</Link>
              {user ? (
                <>
                  <Link to="/profile" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-600">Profile</Link>
                  <button onClick={onLogout} className="w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50">Logout</button>
                </>
              ) : (
                <Link to="/login" className="block px-3 py-2 rounded-md text-base font-medium text-emerald-600">Sign In</Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const CampaignCard: React.FC<{ campaign: Campaign }> = ({ campaign }) => {
  return (
    <Link to={`/campaigns/${campaign.id}`} className="group">
      <motion.div 
        whileHover={{ y: -4 }}
        className="bg-white rounded-2xl border border-emerald-100 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
      >
        <div className="relative h-48 overflow-hidden">
          <img 
            src={campaign.banner || `https://picsum.photos/seed/${campaign.id}/800/600`} 
            alt={campaign.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            referrerPolicy="no-referrer"
          />
          <div className="absolute top-4 left-4">
            <span className="bg-white/90 backdrop-blur-sm text-emerald-700 text-xs font-bold px-3 py-1.5 rounded-full shadow-sm">
              {campaign.area_type}
            </span>
          </div>
        </div>
        <div className="p-5">
          <h3 className="text-lg font-bold text-gray-900 group-hover:text-emerald-600 transition-colors line-clamp-1">
            {campaign.title}
          </h3>
          <div className="flex items-center gap-2 mt-2 text-gray-500 text-sm">
            <MapPin className="w-4 h-4 text-emerald-500" />
            <span className="line-clamp-1">{campaign.location_name}</span>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-emerald-100 flex items-center justify-center text-[10px] font-bold text-emerald-700">
                    {i}
                  </div>
                ))}
              </div>
              <span className="text-xs text-gray-500 font-medium">+{campaign.volunteer_count} joined</span>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400 font-medium">Starts</p>
              <p className="text-sm font-bold text-emerald-600">{formatDate(campaign.start_date)}</p>
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
};

// --- Pages ---

const HomePage = ({ user }: { user: UserProfile | null }) => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);

  useEffect(() => {
    fetch('/api/campaigns')
      .then(res => res.json())
      .then(setCampaigns);
  }, []);

  return (
    <div className="space-y-12 pb-20">
      {/* Hero Section */}
      <section className="relative h-[500px] flex items-center overflow-hidden rounded-3xl mx-4 mt-4">
        <img 
          src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=2000" 
          className="absolute inset-0 w-full h-full object-cover"
          alt="Hero"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/90 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-8 w-full">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="max-w-2xl"
          >
            <span className="inline-block bg-emerald-500/20 backdrop-blur-md text-emerald-300 text-sm font-bold px-4 py-2 rounded-full mb-6">
              Join the Movement for a Cleaner Planet
            </span>
            <h1 className="text-5xl md:text-6xl font-black text-white leading-tight mb-6">
              Small Actions, <br />
              <span className="text-emerald-400">Big Impact.</span>
            </h1>
            <p className="text-xl text-emerald-50/80 mb-8 leading-relaxed">
              Connect with students and volunteers to organize environmental cleaning campaigns. 
              Track your progress, earn rewards, and build a plastic-free future.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/campaigns" className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold px-8 py-4 rounded-2xl transition-all shadow-lg shadow-emerald-500/25 flex items-center gap-2">
                Explore Campaigns <ChevronRight className="w-5 h-5" />
              </Link>
              {user?.role === 'admin' && (
                <Link to="/create-campaign" className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white font-bold px-8 py-4 rounded-2xl transition-all border border-white/20">
                  Start a Campaign
                </Link>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'Campaigns Completed', value: '8', icon: Leaf, color: 'text-emerald-600' },
          { label: 'Total Volunteers', value: '200', icon: Users, color: 'text-blue-600' },
          { label: 'Waste Collected', value: '450kg', icon: Trash2, color: 'text-orange-600' },
          { label: 'Impact Score', value: '8.8', icon: BarChart3, color: 'text-purple-600' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-3xl border border-emerald-50 shadow-sm text-center"
          >
            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4", stat.color.replace('text', 'bg') + '/10')}>
              <stat.icon className={cn("w-6 h-6", stat.color)} />
            </div>
            <p className="text-3xl font-black text-gray-900 mb-1">{stat.value}</p>
            <p className="text-sm font-medium text-gray-500">{stat.label}</p>
          </motion.div>
        ))}
      </section>

      {/* Active Campaigns */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-black text-gray-900">Active Campaigns</h2>
            <p className="text-gray-500 font-medium mt-1">Join a cleaning drive near you today</p>
          </div>
          <Link to="/campaigns" className="text-emerald-600 font-bold flex items-center gap-1 hover:gap-2 transition-all">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {campaigns.slice(0, 3).map((campaign: Campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>
      </section>
    </div>
  );
};

const CampaignDetailPage = ({ user }: { user: UserProfile | null }) => {
  const { id } = useParams();
  const [campaign, setCampaign] = useState<any>(null);
  const [message, setMessage] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const [proofData, setProofData] = useState({ type: '', image_url: '', description: '', waste_kg: 0, hours: 0 });
  const [isSubmittingProof, setIsSubmittingProof] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`/api/campaigns/${id}`)
      .then(res => res.json())
      .then(setCampaign);
  }, [id]);

  const handleJoin = async () => {
    if (!user) return navigate('/login');
    setIsJoining(true);
    const res = await fetch(`/api/campaigns/${id}/join`, { 
      method: 'POST',
      headers: { 'x-user-id': user.id.toString() }
    });
    if (res.ok) {
      const updated = await fetch(`/api/campaigns/${id}`).then(r => r.json());
      setCampaign(updated);
    }
    setIsJoining(false);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    if (!message.trim()) return;
    const res = await fetch('/api/discussions', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'x-user-id': user.id.toString()
      },
      body: JSON.stringify({ campaign_id: id, message })
    });
    if (res.ok) {
      setMessage('');
      const updated = await fetch(`/api/campaigns/${id}`).then(r => r.json());
      setCampaign(updated);
    }
  };

  const handleProofSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setIsSubmittingProof(true);
    const res = await fetch(`/api/campaigns/${id}/proof`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'x-user-id': user.id.toString()
      },
      body: JSON.stringify(proofData)
    });
    if (res.ok) {
      alert('Proof submitted successfully!');
      setProofData({ type: '', image_url: '', description: '', waste_kg: 0, hours: 0 });
      const updated = await fetch(`/api/campaigns/${id}`).then(r => r.json());
      setCampaign(updated);
    }
    setIsSubmittingProof(false);
  };

  if (!campaign) return <div className="p-20 text-center">Loading...</div>;

  const isParticipant = campaign.participants.some((p: any) => p.user_id === user?.id);
  const requiredProofs = JSON.parse(campaign.required_proofs || '[]');

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-emerald-100 overflow-hidden shadow-sm">
          <img src={campaign.banner} className="w-full h-64 object-cover" alt="Banner" />
          <div className="p-8">
            <div className="flex items-center gap-2 mb-4">
              <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                {campaign.area_type}
              </span>
              <span className="bg-blue-100 text-blue-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                {campaign.status}
              </span>
            </div>
            <h1 className="text-4xl font-black text-gray-900 mb-4">{campaign.title}</h1>
            <div className="flex flex-wrap gap-6 text-gray-500 font-medium">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-emerald-500" />
                {campaign.location_name}
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-500" />
                {formatDate(campaign.start_date)}
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-500" />
                {campaign.duration} Hours
              </div>
              {campaign.maps_url && (
                <a 
                  href={campaign.maps_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-emerald-600 hover:underline"
                >
                  <MapPin className="w-5 h-5" />
                  View on Maps
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Description & Instructions */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-8 shadow-sm space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">About this Campaign</h2>
            <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{campaign.description}</p>
          </div>
          {campaign.instructions && (
            <div className="bg-emerald-50 rounded-2xl p-6 border border-emerald-100">
              <h3 className="text-lg font-bold text-emerald-900 mb-2">Special Instructions</h3>
              <p className="text-emerald-800 text-sm leading-relaxed">{campaign.instructions}</p>
            </div>
          )}
        </div>

        {/* Proof Submission (Participants Only) */}
        {isParticipant && (
          <div className="bg-white rounded-3xl border border-emerald-100 p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Camera className="w-6 h-6 text-emerald-500" />
              Submit Proof
            </h2>
            <form onSubmit={handleProofSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Proof Type</label>
                  <select 
                    required
                    value={proofData.type}
                    onChange={e => setProofData({...proofData, type: e.target.value})}
                    className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    <option value="">Select Type</option>
                    {requiredProofs.map((p: string) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Image URL</label>
                  <input 
                    required
                    type="url" 
                    value={proofData.image_url}
                    onChange={e => setProofData({...proofData, image_url: e.target.value})}
                    placeholder="https://..."
                    className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Description</label>
                <textarea 
                  required
                  rows={2}
                  value={proofData.description}
                  onChange={e => setProofData({...proofData, description: e.target.value})}
                  placeholder="What's happening in this photo?"
                  className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Waste Collected (kg)</label>
                  <input 
                    type="number" 
                    value={proofData.waste_kg}
                    onChange={e => setProofData({...proofData, waste_kg: parseFloat(e.target.value)})}
                    className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Hours Spent</label>
                  <input 
                    type="number" 
                    value={proofData.hours}
                    onChange={e => setProofData({...proofData, hours: parseInt(e.target.value)})}
                    className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>
              <button 
                disabled={isSubmittingProof}
                className="w-full bg-emerald-600 text-white font-black py-4 rounded-2xl hover:bg-emerald-700 transition-all disabled:opacity-50"
              >
                {isSubmittingProof ? 'Submitting...' : 'Submit Proof for Verification'}
              </button>
            </form>
          </div>
        )}

        {/* Impact Gallery */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Trophy className="w-6 h-6 text-emerald-500" />
            Impact Gallery
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {campaign.proofs?.filter((p: any) => p.status === 'completed').map((p: any) => (
              <div key={p.id} className="group relative aspect-square rounded-2xl overflow-hidden border border-emerald-50">
                <img src={p.image_url} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt="Proof" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                  <p className="text-[10px] font-black text-white uppercase tracking-widest">{p.type}</p>
                  <p className="text-[10px] text-emerald-300 font-bold">{p.user_name}</p>
                </div>
              </div>
            ))}
            {(!campaign.proofs || campaign.proofs.filter((p: any) => p.status === 'completed').length === 0) && (
              <div className="col-span-full py-12 text-center text-gray-400 font-medium bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                No approved proofs yet. Be the first to contribute!
              </div>
            )}
          </div>
        </div>

        {/* Discussion */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-emerald-500" />
            Discussion Board
          </h2>
          <div className="space-y-6 max-h-[400px] overflow-y-auto mb-8 pr-4">
            {campaign.discussions.map((d: any) => (
              <div key={d.id} className="flex gap-4">
                <img src={d.avatar} className="w-10 h-10 rounded-full" alt="Avatar" />
                <div className="flex-1 bg-gray-50 rounded-2xl p-4">
                  <div className="flex justify-between items-center mb-1">
                    <p className="font-bold text-sm text-gray-900">{d.name}</p>
                    <p className="text-[10px] text-gray-400">{new Date(d.timestamp).toLocaleTimeString()}</p>
                  </div>
                  <p className="text-sm text-gray-600">{d.message}</p>
                </div>
              </div>
            ))}
          </div>
          <form onSubmit={handleSendMessage} className="flex gap-4">
            <input 
              type="text" 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask a question or share a tip..."
              className="flex-1 bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
            <button className="bg-emerald-600 text-white font-bold px-6 py-4 rounded-2xl hover:bg-emerald-700 transition-colors">
              Send
            </button>
          </form>
        </div>
      </div>

      {/* Sidebar */}
      <div className="space-y-8">
        <div className="bg-emerald-900 rounded-3xl p-8 text-white shadow-xl">
          <h3 className="text-xl font-bold mb-6">Campaign Status</h3>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm font-medium mb-2">
                <span>Volunteers</span>
                <span>{campaign.participants.length} / {campaign.target_volunteers}</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-emerald-400 transition-all duration-1000" 
                  style={{ width: `${Math.min(100, (campaign.participants.length / campaign.target_volunteers) * 100)}%` }}
                />
              </div>
            </div>
            {!isParticipant ? (
              <button 
                onClick={handleJoin}
                disabled={isJoining}
                className="w-full bg-white text-emerald-900 font-black py-4 rounded-2xl hover:bg-emerald-50 transition-all disabled:opacity-50"
              >
                {isJoining ? 'Joining...' : 'Join Campaign'}
              </button>
            ) : (
              <div className="bg-emerald-800/50 rounded-2xl p-4 text-center border border-emerald-700">
                <p className="text-sm font-bold text-emerald-300">You are a Participant</p>
                <p className="text-[10px] text-emerald-400 mt-1 uppercase tracking-widest">Submit proofs to earn points</p>
              </div>
            )}
            <p className="text-xs text-emerald-300 text-center font-medium">
              Earn +10 points for joining and +50 for completion
            </p>
          </div>
        </div>

        {/* Required Proofs Checklist */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-8 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Required Proofs</h3>
          <div className="space-y-3">
            {requiredProofs.map((p: string) => (
              <div key={p} className="flex items-center gap-3 text-sm text-gray-600 font-medium">
                <CheckCircle className="w-5 h-5 text-emerald-500" />
                {p}
              </div>
            ))}
            {requiredProofs.length === 0 && (
              <p className="text-xs text-gray-400 italic">No specific proofs required for this campaign.</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-emerald-100 p-8 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Organizer</h3>
          <div className="flex items-center gap-4 mb-6">
            <img src={campaign.organizer_avatar} className="w-12 h-12 rounded-full" alt="Organizer" />
            <div>
              <p className="font-bold text-gray-900">{campaign.organizer_name}</p>
              <p className="text-xs text-emerald-600 font-bold">Verified Organizer</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-emerald-100 p-8 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Participants</h3>
          <div className="grid grid-cols-5 gap-3">
            {campaign.participants.map((p: any) => (
              <img 
                key={p.id} 
                src={p.avatar} 
                title={p.name}
                className="w-full aspect-square rounded-xl border border-emerald-50" 
                alt={p.name} 
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const CreateCampaignPage = ({ user }: { user: UserProfile | null }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    area_type: 'College Campus',
    location_name: '',
    maps_url: '',
    instructions: '',
    required_proofs: [] as string[],
    start_date: '',
    end_date: '',
    duration: 2,
    target_volunteers: 10,
    banner: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=1000'
  });

  const proofOptions = [
    'Before Cleaning Photo',
    'During Cleaning Photo',
    'After Cleaning Photo',
    'Waste Collected Photo',
    'Short Video Proof',
    'Geo-location Tag Required',
    'Time Stamp Required',
    'Waste Quantity Report (kg)',
    'Attendance Selfie'
  ];

  const handleChecklistChange = (option: string) => {
    setFormData(prev => ({
      ...prev,
      required_proofs: prev.required_proofs.includes(option)
        ? prev.required_proofs.filter(o => o !== option)
        : [...prev.required_proofs, option]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    const res = await fetch('/api/campaigns', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'x-user-id': user.id.toString()
      },
      body: JSON.stringify(formData)
    });
    if (res.ok) {
      const { id } = await res.json();
      navigate(`/campaigns/${id}`);
    } else {
      const data = await res.json();
      alert(data.error || 'Failed to create campaign');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white rounded-[40px] border border-emerald-100 p-10 shadow-xl">
        <div className="flex items-center gap-4 mb-8">
          <div className="bg-emerald-600 p-3 rounded-2xl">
            <PlusCircle className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-gray-900">Create New Campaign</h1>
            <p className="text-gray-500 font-medium">Define the mission and required proofs</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="md:col-span-2">
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Campaign Name</label>
            <input 
              required
              type="text" 
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
              placeholder="e.g. Campus Plastic Cleanup Drive"
              className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Banner Image URL</label>
            <input 
              required
              type="url" 
              value={formData.banner}
              onChange={e => setFormData({...formData, banner: e.target.value})}
              className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Description</label>
            <textarea 
              required
              rows={4}
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              placeholder="Describe the goals and impact of this campaign..."
              className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Area Type</label>
            <select 
              value={formData.area_type}
              onChange={e => setFormData({...formData, area_type: e.target.value})}
              className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              <option>College Campus</option>
              <option>Road</option>
              <option>Park</option>
              <option>Beach</option>
              <option>Village</option>
              <option>Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Location Name</label>
            <input 
              required
              type="text" 
              value={formData.location_name}
              onChange={e => setFormData({...formData, location_name: e.target.value})}
              placeholder="e.g. Main Quad"
              className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Google Maps Link</label>
            <input 
              required
              type="url" 
              value={formData.maps_url}
              onChange={e => setFormData({...formData, maps_url: e.target.value})}
              placeholder="https://goo.gl/maps/..."
              className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Start Date</label>
            <input 
              required
              type="date" 
              value={formData.start_date}
              onChange={e => setFormData({...formData, start_date: e.target.value})}
              className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">End Date</label>
            <input 
              required
              type="date" 
              value={formData.end_date}
              onChange={e => setFormData({...formData, end_date: e.target.value})}
              className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Duration (Hours)</label>
            <input 
              required
              type="number" 
              value={formData.duration}
              onChange={e => setFormData({...formData, duration: parseInt(e.target.value)})}
              className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Volunteer Limit</label>
            <input 
              required
              type="number" 
              value={formData.target_volunteers}
              onChange={e => setFormData({...formData, target_volunteers: parseInt(e.target.value)})}
              className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Custom Instructions</label>
            <textarea 
              rows={3}
              value={formData.instructions}
              onChange={e => setFormData({...formData, instructions: e.target.value})}
              placeholder="Specific safety rules or equipment needed..."
              className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-4 ml-1">Mandatory Proof Checklist</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-emerald-50/50 p-6 rounded-3xl border border-emerald-100">
              {proofOptions.map(option => (
                <label key={option} className="flex items-center gap-3 cursor-pointer group">
                  <div 
                    onClick={() => handleChecklistChange(option)}
                    className={cn(
                      "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
                      formData.required_proofs.includes(option)
                        ? "bg-emerald-600 border-emerald-600"
                        : "bg-white border-emerald-200 group-hover:border-emerald-400"
                    )}
                  >
                    {formData.required_proofs.includes(option) && <CheckCircle className="w-4 h-4 text-white" />}
                  </div>
                  <span className="text-sm font-bold text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="md:col-span-2 pt-4">
            <button className="w-full bg-emerald-600 text-white font-black py-5 rounded-2xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20">
              Launch Campaign
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const LeaderboardPage = () => {
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/leaderboard')
      .then(res => res.json())
      .then(setUsers);
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="inline-block bg-emerald-100 p-4 rounded-3xl mb-4">
          <Trophy className="w-12 h-12 text-emerald-600" />
        </div>
        <h1 className="text-4xl font-black text-gray-900">Eco Warriors</h1>
        <p className="text-gray-500 font-medium mt-2">Top contributors making a difference this month</p>
      </div>

      <div className="bg-white rounded-[40px] border border-emerald-100 overflow-hidden shadow-xl">
        <div className="grid grid-cols-12 bg-emerald-50 px-8 py-4 text-xs font-black text-emerald-800 uppercase tracking-widest">
          <div className="col-span-1">Rank</div>
          <div className="col-span-6">Volunteer</div>
          <div className="col-span-3">College</div>
          <div className="col-span-2 text-right">Points</div>
        </div>
        <div className="divide-y divide-emerald-50">
          {users.map((user, i) => (
            <motion.div 
              key={user.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="grid grid-cols-12 px-8 py-6 items-center hover:bg-emerald-50/30 transition-colors"
            >
              <div className="col-span-1">
                {i < 3 ? (
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center font-black text-sm",
                    i === 0 ? "bg-yellow-400 text-yellow-900" : 
                    i === 1 ? "bg-gray-300 text-gray-800" : 
                    "bg-orange-300 text-orange-900"
                  )}>
                    {i + 1}
                  </div>
                ) : (
                  <span className="text-gray-400 font-bold ml-3">{i + 1}</span>
                )}
              </div>
              <div className="col-span-6 flex items-center gap-4">
                <img src={user.avatar} className="w-12 h-12 rounded-2xl border-2 border-emerald-50" alt="Avatar" />
                <div>
                  <p className="font-bold text-gray-900">{user.name}</p>
                  <p className="text-xs text-emerald-600 font-bold uppercase tracking-tighter">{user.role}</p>
                </div>
              </div>
              <div className="col-span-3 text-sm text-gray-500 font-medium truncate pr-4">
                {user.college}
              </div>
              <div className="col-span-2 text-right">
                <p className="text-lg font-black text-emerald-600">{formatPoints(user.points)}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

const ProfilePage = ({ user }: { user: UserProfile | null }) => {
  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Profile Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-[40px] border border-emerald-100 p-8 text-center shadow-sm">
            <div className="relative inline-block mb-6">
              <img src={user.avatar} className="w-32 h-32 rounded-[40px] border-4 border-emerald-50 shadow-lg" alt="Avatar" />
              <div className="absolute -bottom-2 -right-2 bg-emerald-600 p-2 rounded-2xl border-4 border-white">
                <Award className="w-6 h-6 text-white" />
              </div>
            </div>
            <h1 className="text-2xl font-black text-gray-900">{user.name}</h1>
            <p className="text-emerald-600 font-bold text-sm uppercase tracking-widest mb-4">{user.role}</p>
            <p className="text-gray-500 text-sm font-medium mb-6">{user.college}</p>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-emerald-50 p-4 rounded-3xl">
                <p className="text-xl font-black text-emerald-700">{formatPoints(user.points)}</p>
                <p className="text-[10px] font-bold text-emerald-600 uppercase">Points</p>
              </div>
              <div className="bg-emerald-50 p-4 rounded-3xl">
                <p className="text-xl font-black text-emerald-700">{user.hours_contributed}</p>
                <p className="text-[10px] font-bold text-emerald-600 uppercase">Hours</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[40px] border border-emerald-100 p-8 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Badges</h3>
            <div className="flex flex-wrap gap-3">
              {['Eco Warrior', 'Plastic Free', 'Green Leader', 'Early Bird'].map(badge => (
                <span key={badge} className="bg-emerald-50 text-emerald-700 text-[10px] font-black px-3 py-2 rounded-xl uppercase tracking-wider">
                  {badge}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-8">
          <div className="bg-white rounded-[40px] border border-emerald-100 p-10 shadow-sm">
            <h2 className="text-2xl font-black text-gray-900 mb-6">About Me</h2>
            <p className="text-gray-600 leading-relaxed font-medium">
              {user.bio || "Passionate about environmental sustainability and building a plastic-free future for our community. Active volunteer since 2024."}
            </p>
          </div>

          <div className="bg-white rounded-[40px] border border-emerald-100 p-10 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black text-gray-900">Completed Activities</h2>
              <div className="bg-emerald-50 text-emerald-700 text-xs font-bold px-4 py-2 rounded-full">
                8 Campaigns Total
              </div>
            </div>
            
            <div className="space-y-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-center gap-6 p-6 rounded-3xl border border-emerald-50 hover:border-emerald-200 transition-colors group">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0">
                    <img src={`https://picsum.photos/seed/${i+10}/200/200`} className="w-full h-full object-cover" alt="Activity" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-bold text-gray-900 group-hover:text-emerald-600 transition-colors">Campus Road Cleanup #{i}</h4>
                    <p className="text-sm text-gray-500 font-medium">Completed on {formatDate('2024-01-15')}</p>
                    <div className="flex gap-4 mt-2">
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">2.5kg Waste</span>
                      <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">3 Hours</span>
                    </div>
                  </div>
                  <button className="p-3 rounded-2xl bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-all">
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('eco_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      fetch('/api/notifications', {
        headers: { 'x-user-id': user.id.toString() }
      }).then(res => res.json()).then(setNotifications);
    }
  }, [user]);

  const handleLogin = (userData: UserProfile) => {
    setUser(userData);
    localStorage.setItem('eco_user', JSON.stringify(userData));
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out: ", error);
    }
    setUser(null);
    localStorage.removeItem('eco_user');
  };

  return (
    <Router>
      <div className="min-h-screen bg-[#F8FAF9] font-sans text-gray-900">
        <Navbar user={user} notifications={notifications} onLogout={handleLogout} />
        
        <main className="pb-12">
          <Routes>
            <Route path="/" element={<HomePage user={user} />} />
            <Route path="/login" element={<AuthPage onLogin={handleLogin} />} />
            <Route path="/campaigns" element={<div className="max-w-7xl mx-auto px-4 py-12"><h1 className="text-4xl font-black mb-8">All Campaigns</h1><CampaignsGrid user={user} /></div>} />
            <Route path="/campaigns/:id" element={<CampaignDetailPage user={user} />} />
            
            {/* Protected Routes */}
            <Route path="/create-campaign" element={
              <ProtectedRoute user={user} roles={['organizer', 'admin', 'student']}>
                <CreateCampaignPage user={user} />
              </ProtectedRoute>
            } />
            
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            
            <Route path="/profile" element={
              <ProtectedRoute user={user}>
                <ProfilePage user={user} />
              </ProtectedRoute>
            } />
            
            <Route path="/notifications" element={
              <ProtectedRoute user={user}>
                <NotificationsPage notifications={notifications} />
              </ProtectedRoute>
            } />
            
            <Route path="/forum" element={<ForumPage user={user} />} />

            {/* Admin Routes */}
            <Route path="/admin/*" element={
              <ProtectedRoute user={user} roles={['admin']}>
                <AdminDashboard user={user} />
              </ProtectedRoute>
            } />
          </Routes>
        </main>

        <footer className="bg-emerald-950 text-white py-16">
          <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <Leaf className="w-8 h-8 text-emerald-400" />
                <span className="text-2xl font-bold tracking-tight">EcoUnity</span>
              </div>
              <p className="text-emerald-100/60 max-w-md leading-relaxed">
                Building a global community of eco-warriors dedicated to a plastic-free future. 
                Join us in making our campuses and cities cleaner, one campaign at a time.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-emerald-400 uppercase tracking-widest text-sm">Platform</h4>
              <ul className="space-y-4 text-emerald-100/60 font-medium">
                <li><Link to="/campaigns" className="hover:text-white transition-colors">Campaigns</Link></li>
                <li><Link to="/leaderboard" className="hover:text-white transition-colors">Leaderboard</Link></li>
                <li><Link to="/forum" className="hover:text-white transition-colors">Community</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-emerald-400 uppercase tracking-widest text-sm">Support</h4>
              <ul className="space-y-4 text-emerald-100/60 font-medium">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
              </ul>
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-4 mt-16 pt-8 border-t border-white/10 text-center text-emerald-100/40 text-sm font-medium">
            © 2026 EcoUnity. All rights reserved. Built for a Greener Tomorrow.
          </div>
        </footer>
      </div>
    </Router>
  );
}

const ProtectedRoute = ({ user, roles, children }: { user: UserProfile | null, roles?: string[], children: React.ReactNode }) => {
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role.toLowerCase())) return <Navigate to="/" replace />;
  return <>{children}</>;
};

import { auth } from './firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  sendEmailVerification
} from 'firebase/auth';
import { Navigate } from 'react-router-dom';

const AuthPage = ({ onLogin }: { onLogin: (user: UserProfile) => void }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [role, setRole] = useState('volunteer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [college, setCollege] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      if (isLogin) {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        if (!userCredential.user.emailVerified) {
          await signOut(auth);
          setNeedsVerification(true);
          return;
        }
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await sendEmailVerification(userCredential.user);
        await signOut(auth);
        setNeedsVerification(true);
        return;
      }
      
      // Create a mock user profile to satisfy the app's state
      // We are only authenticating and not saving profile data as requested
      const mockUser: UserProfile = {
        id: Math.floor(Math.random() * 1000000),
        name: name || email.split('@')[0],
        email: email,
        college: college || 'EcoUnity Member',
        role: role.toLowerCase(),
        points: 0,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
        bio: '',
        hours_contributed: 0
      };
      
      onLogin(mockUser);
      navigate(mockUser.role === 'admin' ? '/admin' : '/');
    } catch (err: any) {
      if (isLogin) {
        setError('Email or password is incorrect');
      } else {
        if (err.code === 'auth/email-already-in-use') {
          setError('User already exists. Please sign in');
        } else {
          setError(err.message || 'Authentication failed');
        }
      }
    }
  };

  if (needsVerification) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="bg-white rounded-[40px] border border-emerald-100 p-10 shadow-2xl text-center">
          <div className="inline-block bg-emerald-600 p-3 rounded-2xl mb-6">
            <Bell className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-black text-gray-900 mb-4">Verify Your Email</h1>
          <p className="text-gray-500 font-medium mb-8">
            We have sent you a verification email to <span className="text-emerald-600 font-bold">{email}</span>. Please verify it and log in.
          </p>
          <button 
            onClick={() => {
              setNeedsVerification(false);
              setIsLogin(true);
            }}
            className="w-full bg-emerald-600 text-white font-black py-5 rounded-2xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20"
          >
            Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-20">
      <div className="bg-white rounded-[40px] border border-emerald-100 p-10 shadow-2xl">
        <div className="text-center mb-8">
          <div className="inline-block bg-emerald-600 p-3 rounded-2xl mb-4">
            <Leaf className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-black text-gray-900">{isLogin ? 'Welcome Back' : 'Join EcoUnity'}</h1>
          <p className="text-gray-500 font-medium mt-2">
            {isLogin ? 'Sign in to continue your impact' : 'Start your journey towards a cleaner planet'}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm font-bold p-4 rounded-2xl mb-6 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {!isLogin && (
            <>
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Full Name</label>
                <input 
                  required
                  type="text" 
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">College / Organization</label>
                <input 
                  required
                  type="text" 
                  value={college}
                  onChange={e => setCollege(e.target.value)}
                  className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Email Address</label>
            <input 
              required
              type="email" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2 ml-1">
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest">Password</label>
              {isLogin && (
                <button type="button" className="text-[10px] font-bold text-emerald-600 hover:underline">Forgot Password?</button>
              )}
            </div>
            <input 
              required
              type="password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Role</label>
            <select 
              value={role}
              onChange={e => setRole(e.target.value)}
              className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              <option value="volunteer">Volunteer</option>
              <option value="student">Student</option>
              {isLogin && <option value="admin">Admin</option>}
            </select>
          </div>

          <button className="w-full bg-emerald-600 text-white font-black py-5 rounded-2xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20">
            {isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
          >
            {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
          </button>
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = ({ user }: { user: UserProfile }) => {
  const [stats, setStats] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetch('/api/admin/stats', { headers: { 'x-user-id': user.id.toString() } })
      .then(res => res.json())
      .then(setStats);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      {/* Admin Sidebar */}
      <aside className="w-64 flex-shrink-0 space-y-2">
        <div className="bg-white rounded-3xl border border-emerald-100 p-4 shadow-sm">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'campaigns', label: 'Campaigns', icon: Leaf },
            { id: 'users', label: 'Users', icon: Users },
            { id: 'proofs', label: 'Verify Proofs', icon: Camera },
            { id: 'notifications', label: 'Broadcast', icon: Bell },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all",
                activeTab === tab.id 
                  ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/20" 
                  : "text-gray-500 hover:bg-emerald-50 hover:text-emerald-600"
              )}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </div>
      </aside>

      {/* Main Admin Content */}
      <div className="flex-1 space-y-8">
        {activeTab === 'overview' && stats && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-blue-600' },
                { label: 'Total Campaigns', value: stats.totalCampaigns, icon: Leaf, color: 'text-emerald-600' },
                { label: 'Waste Collected', value: `${stats.totalWaste}kg`, icon: Trash2, color: 'text-orange-600' },
              ].map((s, i) => (
                <div key={i} className="bg-white p-8 rounded-[40px] border border-emerald-100 shadow-sm">
                  <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-4", s.color.replace('text', 'bg') + '/10')}>
                    <s.icon className={cn("w-6 h-6", s.color)} />
                  </div>
                  <p className="text-4xl font-black text-gray-900">{s.value}</p>
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mt-1">{s.label}</p>
                </div>
              ))}
            </div>
            
            <div className="bg-white rounded-[40px] border border-emerald-100 p-10 shadow-sm">
              <h3 className="text-xl font-black text-gray-900 mb-6">Recent Activity</h3>
              <div className="space-y-4">
                <p className="text-gray-500 font-medium">System monitoring active. All services operational.</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && <AdminUsersList user={user} />}
        {activeTab === 'campaigns' && <AdminCampaignsList user={user} />}
        {activeTab === 'proofs' && <AdminProofsList user={user} />}
        {activeTab === 'notifications' && <AdminNotificationPanel user={user} />}
      </div>
    </div>
  );
};

const AdminUsersList = ({ user }: { user: UserProfile }) => {
  const [users, setUsers] = useState<any[]>([]);
  
  const fetchUsers = () => {
    fetch('/api/admin/users', { headers: { 'x-user-id': user.id.toString() } })
      .then(res => res.json())
      .then(setUsers);
  };

  useEffect(fetchUsers, []);

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    const res = await fetch(`/api/admin/users/${id}`, { 
      method: 'DELETE',
      headers: { 'x-user-id': user.id.toString() }
    });
    if (res.ok) fetchUsers();
  };

  return (
    <div className="bg-white rounded-[40px] border border-emerald-100 overflow-hidden shadow-sm">
      <div className="px-8 py-6 border-b border-emerald-50 flex justify-between items-center">
        <h3 className="text-xl font-black text-gray-900">User Management</h3>
        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">{users.length} Users</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-emerald-50/50 text-[10px] font-black text-emerald-800 uppercase tracking-widest">
            <tr>
              <th className="px-8 py-4">User</th>
              <th className="px-8 py-4">College</th>
              <th className="px-8 py-4">Role</th>
              <th className="px-8 py-4">Points</th>
              <th className="px-8 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-emerald-50">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-emerald-50/20 transition-colors">
                <td className="px-8 py-4">
                  <div className="flex items-center gap-3">
                    <img src={u.avatar} className="w-10 h-10 rounded-xl" alt="" />
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{u.name}</p>
                      <p className="text-xs text-gray-400">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-4 text-sm text-gray-500 font-medium">{u.college}</td>
                <td className="px-8 py-4">
                  <span className={cn(
                    "text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-tighter",
                    u.role === 'admin' ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"
                  )}>
                    {u.role}
                  </span>
                </td>
                <td className="px-8 py-4 font-black text-emerald-600">{u.points}</td>
                <td className="px-8 py-4 text-right">
                  <button 
                    onClick={() => handleDelete(u.id)}
                    className="p-2 text-red-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AdminCampaignsList = ({ user }: { user: UserProfile }) => {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  
  const fetchCampaigns = () => {
    fetch('/api/admin/campaigns', { headers: { 'x-user-id': user.id.toString() } })
      .then(res => res.json())
      .then(setCampaigns);
  };

  useEffect(fetchCampaigns, []);

  const handleStatusUpdate = async (id: number, status: string) => {
    const res = await fetch(`/api/admin/campaigns/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'x-user-id': user.id.toString() 
      },
      body: JSON.stringify({ status })
    });
    if (res.ok) fetchCampaigns();
  };

  return (
    <div className="bg-white rounded-[40px] border border-emerald-100 overflow-hidden shadow-sm">
      <div className="px-8 py-6 border-b border-emerald-50 flex justify-between items-center">
        <h3 className="text-xl font-black text-gray-900">Campaign Management</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-emerald-50/50 text-[10px] font-black text-emerald-800 uppercase tracking-widest">
            <tr>
              <th className="px-8 py-4">Campaign</th>
              <th className="px-8 py-4">Organizer</th>
              <th className="px-8 py-4">Status</th>
              <th className="px-8 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-emerald-50">
            {campaigns.map(c => (
              <tr key={c.id} className="hover:bg-emerald-50/20 transition-colors">
                <td className="px-8 py-4">
                  <p className="font-bold text-gray-900 text-sm">{c.title}</p>
                  <p className="text-xs text-gray-400">{c.location_name}</p>
                </td>
                <td className="px-8 py-4 text-sm text-gray-500 font-medium">{c.organizer_name}</td>
                <td className="px-8 py-4">
                  <span className={cn(
                    "text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-tighter",
                    c.status === 'active' ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-700"
                  )}>
                    {c.status}
                  </span>
                </td>
                <td className="px-8 py-4 text-right space-x-2">
                  {c.status === 'active' ? (
                    <button 
                      onClick={() => handleStatusUpdate(c.id, 'completed')}
                      className="text-xs font-bold text-emerald-600 hover:underline"
                    >
                      Complete
                    </button>
                  ) : (
                    <button 
                      onClick={() => handleStatusUpdate(c.id, 'active')}
                      className="text-xs font-bold text-blue-600 hover:underline"
                    >
                      Reactivate
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AdminProofsList = ({ user }: { user: UserProfile }) => {
  const [proofs, setProofs] = useState<any[]>([]);
  const [remarks, setRemarks] = useState<{ [key: number]: string }>({});
  const [points, setPoints] = useState<{ [key: number]: number }>({});
  
  const fetchProofs = () => {
    fetch('/api/admin/proofs', { headers: { 'x-user-id': user.id.toString() } })
      .then(res => res.json())
      .then(setProofs);
  };

  useEffect(fetchProofs, []);

  const handleVerify = async (id: number, status: string) => {
    const res = await fetch(`/api/admin/proofs/${id}/verify`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'x-user-id': user.id.toString()
      },
      body: JSON.stringify({ 
        status, 
        remarks: remarks[id] || '', 
        points: points[id] || 50 
      })
    });
    if (res.ok) {
      alert(`Proof ${status === 'completed' ? 'approved' : 'rejected'} successfully!`);
      fetchProofs();
    }
  };

  return (
    <div className="bg-white rounded-[40px] border border-emerald-100 p-10 shadow-sm">
      <h3 className="text-xl font-black text-gray-900 mb-8">Proof Verification Queue</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {proofs.map(p => (
          <div key={p.id} className="border border-emerald-50 rounded-3xl overflow-hidden group bg-gray-50/30">
            <div className="relative h-48">
              <img src={p.image_url} className="w-full h-full object-cover" alt="Proof" />
              <div className="absolute top-4 left-4">
                <span className="bg-white/90 backdrop-blur-sm text-[10px] font-black px-2 py-1 rounded-lg uppercase text-emerald-700">
                  {p.type}
                </span>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-bold text-gray-900">{p.user_name}</p>
                  <p className="text-xs text-gray-400">{p.campaign_title}</p>
                </div>
                <p className="text-[10px] text-gray-400 font-bold">{formatDate(p.timestamp)}</p>
              </div>
              <p className="text-sm text-gray-600 italic">"{p.description}"</p>
              
              <div className="space-y-3">
                <input 
                  type="text" 
                  placeholder="Admin remarks..."
                  value={remarks[p.id] || ''}
                  onChange={e => setRemarks({...remarks, [p.id]: e.target.value})}
                  className="w-full bg-white border border-emerald-100 rounded-xl px-4 py-2 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                />
                <div className="flex items-center gap-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase">Points:</label>
                  <input 
                    type="number" 
                    value={points[p.id] || 50}
                    onChange={e => setPoints({...points, [p.id]: parseInt(e.target.value)})}
                    className="w-20 bg-white border border-emerald-100 rounded-xl px-4 py-2 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => handleVerify(p.id, 'completed')}
                  className="flex-1 bg-emerald-600 text-white text-xs font-black py-3 rounded-xl hover:bg-emerald-700 transition-all"
                >
                  Approve
                </button>
                <button 
                  onClick={() => handleVerify(p.id, 'rejected')}
                  className="flex-1 bg-red-50 text-red-600 text-xs font-black py-3 rounded-xl hover:bg-red-100 transition-all"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        ))}
        {proofs.length === 0 && (
          <div className="col-span-2 py-20 text-center text-gray-400 font-medium">
            No proofs pending verification.
          </div>
        )}
      </div>
    </div>
  );
};

const AdminNotificationPanel = ({ user }: { user: UserProfile }) => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [target, setTarget] = useState('all');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/admin/notify', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'x-user-id': user.id.toString() 
      },
      body: JSON.stringify({ title, message, target })
    });
    if (res.ok) {
      setTitle('');
      setMessage('');
      alert('Notification sent successfully!');
    }
    setLoading(false);
  };

  return (
    <div className="bg-white rounded-[40px] border border-emerald-100 p-10 shadow-sm">
      <h3 className="text-xl font-black text-gray-900 mb-8">Broadcast Announcement</h3>
      <form onSubmit={handleSend} className="space-y-6">
        <div>
          <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Target Audience</label>
          <select 
            value={target}
            onChange={e => setTarget(e.target.value)}
            className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          >
            <option value="all">All Registered Users</option>
            <option value="nearby">Nearby Users (Radius X km)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Notification Title</label>
          <input 
            required
            type="text" 
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Urgent: New Cleanup Drive Tomorrow!"
            className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Message Content</label>
          <textarea 
            required
            rows={4}
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder="Write your announcement here..."
            className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
          />
        </div>
        <button 
          disabled={loading}
          className="w-full bg-emerald-600 text-white font-black py-5 rounded-2xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 disabled:opacity-50"
        >
          {loading ? 'Sending...' : 'Send Global Notification'}
        </button>
      </form>
    </div>
  );
};


const CampaignsGrid = ({ user }: { user: UserProfile | null }) => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  useEffect(() => {
    fetch('/api/campaigns').then(res => res.json()).then(setCampaigns);
  }, []);
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      {campaigns.map((c: Campaign) => <CampaignCard key={c.id} campaign={c} />)}
    </div>
  );
};

const NotificationsPage = ({ notifications }: { notifications: any[] }) => {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-black mb-8">Notifications</h1>
      <div className="bg-white rounded-[40px] border border-emerald-100 overflow-hidden shadow-sm">
        {notifications.length === 0 ? (
          <div className="p-20 text-center text-gray-400 font-medium">No notifications yet</div>
        ) : (
          <div className="divide-y divide-emerald-50">
            {notifications.map(n => (
              <div key={n.id} className={cn("p-8 flex gap-6 items-start", !n.is_read && "bg-emerald-50/30")}>
                <div className="bg-emerald-100 p-3 rounded-2xl">
                  <Bell className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-1">{n.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed mb-2">{n.message}</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{formatDate(n.timestamp)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const ForumPage = ({ user }: { user: UserProfile | null }) => {
  const [discussions, setDiscussions] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const navigate = useNavigate();

  const fetchDiscussions = () => {
    fetch('/api/discussions')
      .then(res => res.json())
      .then(setDiscussions);
  };

  useEffect(fetchDiscussions, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    if (!message.trim()) return;
    setIsPosting(true);
    const res = await fetch('/api/discussions', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'x-user-id': user.id.toString()
      },
      body: JSON.stringify({ message }) // campaign_id is null for global forum
    });
    if (res.ok) {
      setMessage('');
      fetchDiscussions();
    }
    setIsPosting(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900">Community Forum</h1>
          <p className="text-gray-500 font-medium mt-2">Discuss environmental issues and share tips</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          {/* Post Box */}
          <div className="bg-white p-8 rounded-[40px] border border-emerald-100 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Start a Conversation</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <textarea 
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Share your thoughts or ask a question..."
                className="w-full bg-emerald-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
                rows={3}
              />
              <button 
                disabled={isPosting}
                className="bg-emerald-600 text-white font-bold px-8 py-3 rounded-2xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 disabled:opacity-50"
              >
                {isPosting ? 'Posting...' : 'Post to Forum'}
              </button>
            </form>
          </div>

          {/* Discussions List */}
          <div className="space-y-6">
            {discussions.map(d => (
              <div key={d.id} className="bg-white p-8 rounded-[40px] border border-emerald-100 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center gap-3 mb-4">
                  <img src={d.avatar} className="w-8 h-8 rounded-full" alt="User" />
                  <span className="text-sm font-bold text-gray-900">{d.name}</span>
                  <span className="text-xs text-gray-400">• {new Date(d.timestamp).toLocaleDateString()}</span>
                </div>
                <p className="text-gray-600 text-sm mb-6 leading-relaxed">
                  {d.message}
                </p>
                <div className="flex items-center gap-6 text-gray-400 text-[10px] font-black uppercase tracking-widest">
                  <button className="flex items-center gap-2 hover:text-emerald-600 transition-colors">
                    <MessageSquare className="w-4 h-4" /> Reply
                  </button>
                  <button className="flex items-center gap-2 hover:text-emerald-600 transition-colors">
                    <Trophy className="w-4 h-4" /> {d.likes || 0} Upvotes
                  </button>
                </div>
              </div>
            ))}
            {discussions.length === 0 && (
              <div className="py-20 text-center text-gray-400 font-medium">
                No discussions yet. Be the first to start one!
              </div>
            )}
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-emerald-900 rounded-[40px] p-8 text-white shadow-xl">
            <h3 className="text-xl font-bold mb-6">Environmental Tips</h3>
            <ul className="space-y-6">
              <li className="flex gap-4">
                <div className="bg-emerald-400/20 p-2 rounded-xl h-fit"><Leaf className="w-4 h-4 text-emerald-400" /></div>
                <p className="text-sm text-emerald-50/80">Carry a reusable water bottle to save ~150 plastic bottles a year.</p>
              </li>
              <li className="flex gap-4">
                <div className="bg-emerald-400/20 p-2 rounded-xl h-fit"><Leaf className="w-4 h-4 text-emerald-400" /></div>
                <p className="text-sm text-emerald-50/80">Use bamboo toothbrushes instead of plastic ones.</p>
              </li>
            </ul>
          </div>
          <div className="bg-white rounded-[40px] border border-emerald-100 p-8 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Trending Topics</h3>
            <div className="space-y-4">
              {['#PlasticFree', '#EcoFriendly', '#Sustainability', '#ZeroWaste'].map(tag => (
                <div key={tag} className="flex justify-between items-center text-sm font-bold">
                  <span className="text-emerald-600">{tag}</span>
                  <span className="text-gray-400">1.2k posts</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
