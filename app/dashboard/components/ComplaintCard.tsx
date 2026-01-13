import React from 'react';
import { FaArrowUp, FaTags, FaMapMarkerAlt } from 'react-icons/fa';
import { Complaint } from '../types';

interface Props {
  complaint: Complaint;
  onToggleUpvote: (id: number, status: boolean) => void;
}

const ComplaintCard: React.FC<Props> = React.memo(({ complaint, onToggleUpvote }) => {
  
  const getTimeAgoString = (createdAt: string) => {
    const diffMs = new Date().getTime() - new Date(createdAt).getTime();
    const minutes = Math.floor(diffMs / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <div className="bg-white border border-gray-300 rounded-xl p-5 mb-5 shadow-sm hover:shadow-md transition-shadow">
      <h2 className="text-xl font-semibold text-gray-800">{complaint.complaint_title}</h2>
      
      <div className="flex gap-4 text-gray-500 text-sm my-2">
        <span className="flex items-center gap-1"><FaTags /> {complaint.complaint_category}</span>
        <span className="flex items-center gap-1"><FaMapMarkerAlt /> {complaint.complaint_location}</span>
      </div>

      <p className="my-3 text-gray-700 leading-relaxed">{complaint.complaint_desc}</p>

      {complaint.complaint_media_url && (
        <div className="mt-4 mb-4 bg-gray-50 rounded-lg flex justify-center border border-gray-100 overflow-hidden h-64">
          <img 
            src={complaint.complaint_media_url} 
            alt="Complaint Attachment" 
            className="h-full w-full object-contain" 
          />
        </div>
      )}

      <div className="flex justify-between items-center mt-4 border-t pt-3 border-gray-100">
        <button
          onClick={() => onToggleUpvote(complaint.complaint_id, complaint.hasUpvoted)}
          className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-200 ${
            complaint.hasUpvoted 
              ? 'bg-yellow-100 border-yellow-200 hover:bg-yellow-200' //active upvote style
              : 'bg-gray-100 border-gray-200 hover:bg-gray-200' //inactive upvote style
          }`}
        >
          <FaArrowUp className={complaint.hasUpvoted ? "text-black" : "text-gray-500"} />
          <span className="font-bold text-gray-800">{complaint.vote_count}</span>
        </button>
        <span className="text-xs text-gray-400 font-medium">
          {getTimeAgoString(complaint.created_at)}
        </span>
      </div>
    </div>
  );
});

export default ComplaintCard;