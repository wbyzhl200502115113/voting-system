import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Home() {
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();

  useEffect(() => {
    const fetchPolls = async () => {
      try {
        const response = await axios.get('/api/polls');
        setPolls(response.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchPolls();
  }, []);

  if (loading) {
    return <div className="flex justify-center items-center h-screen">加载中...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">在线投票系统</h1>
        <div className="flex space-x-4">
          {user ? (
            <>
              <Link to="/create-poll" className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md">
                创建投票
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md">
                  管理后台
                </Link>
              )}
              <button
                onClick={logout}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md"
              >
                退出登录
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md">
                登录
              </Link>
              <Link to="/register" className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md">
                注册
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {polls.map((poll) => (
          <div key={poll._id} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">{poll.title}</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-4">{poll.description}</p>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {new Date(poll.startTime).toLocaleString()} - {new Date(poll.endTime).toLocaleString()}
              </span>
              <Link
                to={`/poll/${poll._id}`}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm"
              >
                查看详情
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Home;