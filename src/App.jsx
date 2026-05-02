import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setThreats, setLoading, toggleTheme } from './store.js';
import axios from 'axios';
import debounce from 'lodash.debounce';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { ShieldAlert, Moon, Sun, Search } from 'lucide-react';

function Dashboard() {
  const dispatch = useDispatch();
  const { data, loading } = useSelector((state) => state.threats);
  const [searchTerm, setSearchTerm] = useState('ransomware');

  const fetchPosts = async (query) => {
    dispatch(setLoading(true));
    try {
      const res = await axios.get(`https://www.reddit.com/r/cybersecurity/search.json?q=${query}&restrict_sr=on&limit=10`);
      const posts = res.data.data.children.map(child => ({
        id: child.data.id,
        title: child.data.title,
        score: child.data.score,
        author: child.data.author,
        url: child.data.url
      }));
      dispatch(setThreats(posts));
    } catch (error) {
      console.error("API Error:", error);
    }
    dispatch(setLoading(false));
  };

  const debouncedSearch = useCallback(
    debounce((query) => fetchPosts(query), 500),
    []
  );

  useEffect(() => {
    debouncedSearch(searchTerm);
  }, [searchTerm, debouncedSearch]);

  const chartData = data.map(post => ({
    name: post.author,
    engagement: post.score
  }));

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <ShieldAlert className="text-red-500"/> Threat Intel Feed
        </h2>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search CVEs, Malware..." 
              className="pl-10 pr-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-800 focus:outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <p className="animate-pulse">Analyzing social streams...</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* List View */}
          <div className="space-y-4 h-[500px] overflow-y-auto pr-2">
            {data.map((post) => (
              <a 
                href={post.url} 
                target="_blank" 
                rel="noreferrer" 
                key={post.id} 
                className="block p-4 rounded-lg bg-white dark:bg-gray-800 shadow hover:border-red-500 border border-transparent transition-all"
              >
                <h3 className="font-semibold mb-2">{post.title}</h3>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Source: u/{post.author} | Threat Score: {post.score}
                </span>
              </a>
            ))}
          </div>
          
          {/* Chart View */}
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow h-[500px]">
            <h3 className="font-semibold mb-4 text-center">Engagement by Threat Actor/Reporter</h3>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" hide />
                <YAxis />
                <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none' }} />
                <Bar dataKey="engagement" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.threats.theme);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <div className="min-h-screen">
      <nav className="bg-white dark:bg-gray-800 shadow px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-black tracking-wider">
          SOC <span className="text-red-500">SOCIAL</span> ANALYTICS
        </h1>
        <button 
          onClick={() => dispatch(toggleTheme())} 
          className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5"/> : <Moon className="w-5 h-5"/>}
        </button>
      </nav>
      <Dashboard />
    </div>
  );
}