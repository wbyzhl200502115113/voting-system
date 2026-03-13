import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Admin() {
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPolls = async () => {
      try {
        const response = await axios.get('/api/polls');
        setPolls(response.data);
      } catch (error) {
        console.error(error);
        setError('获取投票列表失败');
      } finally {
        setLoading(false);
      }
    };

    fetchPolls();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('确定要删除这个投票吗？')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`/api/polls/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        setPolls(polls.filter(poll => poll._id !== id));
      } catch (error) {
        console.error(error);
        setError('删除投票失败');
      }
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">加载中...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">管理后台</h1>
      {error && (
        <div className="bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 p-4 rounded-md mb-4">
          {error}
        </div>
      )}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">投票管理</h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100 dark:bg-gray-700">
                <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-left">标题</th>
                <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-left">创建时间</th>
                <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-left">开始时间</th>
                <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-left">结束时间</th>
                <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-left">操作</th>
              </tr>
            </thead>
            <tbody>
              {polls.map((poll) => (
                <tr key={poll._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">{poll.title}</td>
                  <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">
                    {new Date(poll.createdAt).toLocaleString()}
                  </td>
                  <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">
                    {new Date(poll.startTime).toLocaleString()}
                  </td>
                  <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">
                    {new Date(poll.endTime).toLocaleString()}
                  </td>
                  <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">
                    <button
                      className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md text-sm"
                      onClick={() => handleDelete(poll._id)}
                    >
                      删除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Admin;