import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Feedback } from '../types';
import { Star, MessageSquare, ShieldCheck } from 'lucide-react';

export const FeedbackPage: React.FC = () => {
  const [feedbackList, setFeedbackList] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const res = await api.getFeedback();
        setFeedbackList(res.data);
      } catch (err) {
        console.error('Error fetching guest reviews:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeedback();
  }, []);

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8">
      <div className="border-b-2 border-[#0F0F0F] pb-6">
        <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#FF3E00]">
          GUEST EXPERIENCES &amp; REVIEWS
        </span>
        <h1 className="text-3xl lg:text-4xl font-black uppercase tracking-tighter mt-1 flex items-center gap-3">
          <MessageSquare className="w-8 h-8 text-[#FF3E00]" /> RESIDENT FEEDBACK LOGS
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {feedbackList.map((fb) => (
          <div
            key={fb._id}
            className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F] flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="text-lg font-black uppercase">{fb.guest?.fullName}</h3>
                  <span className="text-[10px] font-mono text-[#0F0F0F]/60">
                    {new Date(fb.createdAt || Date.now()).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-1 bg-[#0F0F0F] text-white px-3 py-1 border border-[#0F0F0F]">
                  <Star className="w-4 h-4 fill-[#FF3E00] text-[#FF3E00]" />
                  <span className="text-xs font-black">{fb.overallRating}.0 / 5.0</span>
                </div>
              </div>

              <p className="text-xs font-serif italic text-[#0F0F0F] bg-[#F9F9F7] p-4 border border-[#0F0F0F] mt-3">
                &ldquo;{fb.comments}&rdquo;
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#0F0F0F]/20 text-[10px] font-bold uppercase text-center">
              <div className="p-2 bg-[#F9F9F7] border border-[#0F0F0F]">
                <span className="block text-[#0F0F0F]/60">Cleanliness</span>
                <span className="text-[#FF3E00] font-black">{fb.cleanlinessRating}/5</span>
              </div>
              <div className="p-2 bg-[#F9F9F7] border border-[#0F0F0F]">
                <span className="block text-[#0F0F0F]/60">Service</span>
                <span className="text-[#FF3E00] font-black">{fb.serviceRating}/5</span>
              </div>
              <div className="p-2 bg-[#F9F9F7] border border-[#0F0F0F]">
                <span className="block text-[#0F0F0F]/60">Amenities</span>
                <span className="text-[#FF3E00] font-black">{fb.amenitiesRating}/5</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
