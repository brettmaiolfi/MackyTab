import React, { useState } from 'react';
import { 
  Heart, 
  Send, 
  MessageSquare, 
  Sparkles, 
  Megaphone, 
  Award, 
  Clock, 
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { useHoopStore } from '../../store/useHoopStore';
import { FeedPostType } from '../../types';

export const ParentPortalView: React.FC = () => {
  const { 
    parentPosts, 
    addParentPost, 
    likeParentPost, 
    events, 
    selectedEventId 
  } = useHoopStore();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [postType, setPostType] = useState<FeedPostType>('coach_note');
  const [author, setAuthor] = useState('Coach Miller');

  const selectedEvent = events.find(e => e.id === selectedEventId) || events[0];

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    await addParentPost({
      eventId: selectedEvent?.id || 'evt-101',
      type: postType,
      title,
      content,
      author,
    });

    setTitle('');
    setContent('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 bg-emerald-500/20 text-emerald-300 text-xs font-semibold px-3 py-1 rounded-full border border-emerald-500/30">
              <Heart className="w-3.5 h-3.5 fill-current text-emerald-400" />
              <span>NJB HoopCraft Parent Portal Feed</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Parent Community & Live Feed
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm max-w-xl">
              Real-time asynchronous score broadcasts, game milestones, coach logistics, and parent cheer feed.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 text-xs space-y-1">
            <span className="font-bold text-emerald-300 block">Active Event Binder:</span>
            <span className="font-extrabold text-white text-sm block">
              {selectedEvent?.title} {selectedEvent?.opponent ? `vs ${selectedEvent.opponent}` : ''}
            </span>
            <span className="text-slate-300">{selectedEvent?.date} • {selectedEvent?.location}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Post Broadcast Form */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xl space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
            <Megaphone className="w-5 h-5 text-emerald-600" />
            <h2 className="font-extrabold text-slate-900 text-base">Broadcast Post</h2>
          </div>

          <form onSubmit={handleCreatePost} className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Author Name / Role</label>
              <input 
                type="text" 
                value={author} 
                onChange={e => setAuthor(e.target.value)} 
                placeholder="e.g. Coach Miller or Team Mom Sarah"
                required
                className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Post Type</label>
              <select 
                value={postType} 
                onChange={e => setPostType(e.target.value as FeedPostType)}
                className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
              >
                <option value="coach_note">Coach Note / Logistics</option>
                <option value="score_update">Score Update Alert</option>
                <option value="stat_milestone">Stat Milestone Highlight</option>
                <option value="parent_qa">Parent Q&A / Discussion</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Title / Headline</label>
              <input 
                type="text" 
                value={title} 
                onChange={e => setTitle(e.target.value)} 
                placeholder="e.g. Snack Schedule & Gym Entrance"
                required
                className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Broadcast Details</label>
              <textarea 
                value={content} 
                onChange={e => setContent(e.target.value)} 
                placeholder="Write message for all parents..."
                rows={3}
                required
                className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl shadow-md shadow-emerald-600/20 flex items-center justify-center space-x-2 transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Broadcast to Parent Feed</span>
            </button>
          </form>
        </div>

        {/* Live Feed Feed Posts Stream */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>Parent Stream ({parentPosts.length} Updates)</span>
            </h2>
            <span className="text-xs text-slate-500 font-medium">Asynchronous Local Sync</span>
          </div>

          <div className="space-y-4">
            {parentPosts.map((post) => (
              <div 
                key={post.id} 
                className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-md hover:shadow-xl transition-all space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                      post.type === 'score_update'
                        ? 'bg-emerald-100 text-emerald-800'
                        : post.type === 'stat_milestone'
                          ? 'bg-purple-100 text-purple-800'
                          : post.type === 'coach_note'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-amber-100 text-amber-800'
                    }`}>
                      {post.type.replace('_', ' ')}
                    </span>
                    <h3 className="font-extrabold text-slate-900 text-base mt-2">{post.title}</h3>
                  </div>

                  <span className="text-[11px] font-semibold text-slate-400 flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {post.timestamp}
                  </span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed font-medium bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  {post.content}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="font-semibold text-slate-500">By {post.author}</span>

                  <button
                    onClick={() => likeParentPost(post.id)}
                    className="flex items-center space-x-1.5 text-slate-600 hover:text-red-500 bg-slate-100 hover:bg-red-50 px-3 py-1.5 rounded-xl transition-all cursor-pointer font-bold"
                  >
                    <Heart className="w-4 h-4 text-red-500 fill-current" />
                    <span>{post.likes} Cheers</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
