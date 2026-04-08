import React, { useState } from 'react';
import { Search, Filter, Radio } from 'lucide-react';
import { useData } from '../../context/DataContext';
import UserLayout from '../../layouts/UserLayout';
import WebinarCard from '../../components/WebinarCard';
import { filterWebinars, paginateArray } from '../../utils/helpers';

const BrowseWebinars = () => {
  const { webinars } = useData();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [level, setLevel] = useState('all');
  const [sortBy, setSortBy] = useState('date-asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const categories = ['all', 'Technology', 'Marketing', 'Business', 'Design'];
  const levels = ['all', 'Beginner', 'Intermediate', 'Advanced'];

  const liveWebinars = webinars.filter(w => w.status === 'live');
  const filteredWebinars = filterWebinars(webinars, { search, category, level, sortBy });
  const paginatedData = paginateArray(filteredWebinars, currentPage, itemsPerPage);

  return (
    <UserLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Browse Webinars
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Discover and join expert-led sessions
            </p>
          </div>
          {liveWebinars.length > 0 && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 animate-pulse">
              <Radio className="w-5 h-5 text-red-600 dark:text-red-400 fill-current" />
              <div>
                <p className="text-sm font-bold text-red-600 dark:text-red-400">
                  {liveWebinars.length} LIVE NOW
                </p>
                <p className="text-xs text-red-500 dark:text-red-500">
                  Join active sessions
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6">
          <div className="grid md:grid-cols-4 gap-4">
            <div className="md:col-span-2 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search webinars..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'All Categories' : cat}
                </option>
              ))}
            </select>

            <select
              value={level}
              onChange={(e) => {
                setLevel(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {levels.map(lvl => (
                <option key={lvl} value={lvl}>
                  {lvl === 'all' ? 'All Levels' : lvl}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedData.items.map(webinar => (
            <WebinarCard key={webinar.id} webinar={webinar} />
          ))}
        </div>

        {paginatedData.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
            >
              Previous
            </button>
            <div className="flex items-center gap-2">
              {Array.from({ length: paginatedData.totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-10 h-10 rounded-xl transition-all ${
                    currentPage === page
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                      : 'border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
            <button
              onClick={() => setCurrentPage(p => Math.min(paginatedData.totalPages, p + 1))}
              disabled={currentPage === paginatedData.totalPages}
              className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </UserLayout>
  );
};

export default BrowseWebinars;