import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

// 注册Chart.js组件
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

function PollDetail() {
  const { id } = useParams();
  const [poll, setPoll] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [voted, setVoted] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPoll = async () => {
      try {
        const response = await axios.get(`/api/polls/${id}`);
        setPoll(response.data);
        
        // 检查用户是否已经投过票
        if (user) {
          const hasVoted = response.data.voters.some(voter => voter.userId === user.id);
          setVoted(hasVoted);
        }
      } catch (error) {
        console.error(error);
        setError('获取投票信息失败');
      } finally {
        setLoading(false);
      }
    };

    fetchPoll();
  }, [id, user]);

  const handleOptionChange = (index) => {
    if (poll.type === 'single') {
      setSelectedOptions([index]);
    } else {
      if (selectedOptions.includes(index)) {
        setSelectedOptions(selectedOptions.filter(i => i !== index));
      } else {
        if (selectedOptions.length < poll.maxVotesPerUser) {
          setSelectedOptions([...selectedOptions, index]);
        }
      }
    }
  };

  const handleVote = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    if (selectedOptions.length === 0) {
      setError('请选择至少一个选项');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`/api/polls/${id}/vote`, { selectedOptions }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setPoll(response.data);
      setVoted(true);
    } catch (error) {
      setError(error.response?.data?.message || '投票失败');
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">加载中...</div>;
  }

  if (error || !poll) {
    return <div className="flex justify-center items-center h-screen">{error || '投票不存在'}</div>;
  }

  // 准备图表数据
  const chartData = {
    labels: poll.options.map(option => option.text),
    datasets: [
      {
        data: poll.options.map(option => option.votes),
        backgroundColor: [
          'rgba(255, 99, 132, 0.6)',
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(153, 102, 255, 0.6)',
          'rgba(255, 159, 64, 0.6)'
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(255, 159, 64, 1)'
        ],
        borderWidth: 1
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom'
      },
      title: {
        display: true,
        text: '投票结果'
      }
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">{poll.title}</h1>
        <p className="text-gray-600 dark:text-gray-300 mb-4">{poll.description}</p>
        <div className="mb-4 text-sm text-gray-500 dark:text-gray-400">
          <p>开始时间：{new Date(poll.startTime).toLocaleString()}</p>
          <p>结束时间：{new Date(poll.endTime).toLocaleString()}</p>
          <p>投票类型：{poll.type === 'single' ? '单选' : '多选'}</p>
          <p>每人最多投票数：{poll.maxVotesPerUser}</p>
        </div>

        {!voted ? (
          <form onSubmit={handleVote} className="mb-6">
            {error && (
              <div className="bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 p-4 rounded-md mb-4">
                {error}
              </div>
            )}
            <div className="space-y-3">
              {poll.options.map((option, index) => (
                <div key={index} className="flex items-center">
                  <input
                    type={poll.type === 'single' ? 'radio' : 'checkbox'}
                    id={`option-${index}`}
                    name={poll.type === 'single' ? 'option' : 'options'}
                    className="mr-2"
                    checked={selectedOptions.includes(index)}
                    onChange={() => handleOptionChange(index)}
                  />
                  <label htmlFor={`option-${index}`} className="text-gray-800 dark:text-white">
                    {option.text}
                  </label>
                </div>
              ))}
            </div>
            <button
              type="submit"
              className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md"
            >
              提交投票
            </button>
          </form>
        ) : (
          <div className="mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">饼图统计</h3>
                <Pie data={chartData} options={chartOptions} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">柱状图统计</h3>
                <Bar data={chartData} options={chartOptions} />
              </div>
            </div>
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">详细数据</h3>
              <div className="space-y-2">
                {poll.options.map((option, index) => {
                  const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);
                  const percentage = totalVotes > 0 ? ((option.votes / totalVotes) * 100).toFixed(2) : 0;
                  return (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-gray-800 dark:text-white">{option.text}</span>
                      <div className="flex items-center space-x-4">
                        <span className="text-gray-600 dark:text-gray-400">{option.votes} 票</span>
                        <span className="text-gray-600 dark:text-gray-400">({percentage}%)</span>
                      </div>
                    </div>
                  );
                })}
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-between">
                  <span className="font-semibold text-gray-800 dark:text-white">总票数</span>
                  <span className="font-semibold text-gray-800 dark:text-white">
                    {poll.options.reduce((sum, opt) => sum + opt.votes, 0)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PollDetail;