import { useEffect, useState } from 'react';
import api from '../api/axios';
import NoticeCard from '../components/NoticeCard';

const NoticeBoardPage = () => {
  const [notices, setNotices] = useState([]);

  useEffect(() => {
    const loadNotices = async () => {
      const response = await api.get('/notices');
      setNotices(response.data.data.notices);
    };

    loadNotices();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-[var(--text)]">Notice Board</h2>
        <p className="mt-2 text-[var(--text-secondary)]">Community updates, events, and important reminders live here.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {notices.map((notice) => (
          <NoticeCard key={notice._id} notice={notice} />
        ))}
      </div>
    </div>
  );
};

export default NoticeBoardPage;
