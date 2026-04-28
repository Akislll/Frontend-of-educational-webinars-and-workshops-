import React, { useState } from 'react';
import { Search, File, Download, ExternalLink, FileText, FileArchive, Video, Lock } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import UserLayout from '../../layouts/UserLayout';
import EmptyState from '../../components/EmptyState';
import { toast } from 'sonner';

const MyResources = () => {
  const { resources, webinars, registrations } = useData();
  const { currentUser } = useAuth();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');

  // Get webinars the user is registered for
  const myRegistrations = registrations.filter(r => r.userId === currentUser.id);
  const myWebinarIds = myRegistrations.map(r => r.webinarId);

  // Get resources for registered webinars
  const myResources = resources.filter(r => myWebinarIds.includes(r.webinarId));

  // Filter resources
  const filteredResources = myResources.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === 'all' || r.type === filterType;
    return matchesSearch && matchesType;
  });

  const handleOpenResource = (resource) => {
    if (resource.url && resource.url !== '#') {
      window.open(resource.url, '_blank', 'noopener,noreferrer');
    } else {
      toast.error('No file URL available');
    }
  };

  const handleDownloadResource = (resource) => {
    if (resource.url && resource.url !== '#') {
      const link = document.createElement('a');
      link.href = resource.url;
      link.download = resource.title;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Download started!');
    } else {
      toast.error('No file URL available');
    }
  };

  const getFileIcon = (type) => {
    switch (type) {
      case 'PDF':
      case 'DOCUMENT':
        return FileText;
      case 'ZIP':
        return FileArchive;
      case 'VIDEO':
        return Video;
      default:
        return File;
    }
  };

  return (
    <UserLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            My Resources
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Access materials from your registered webinars
          </p>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search resources..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="all">All Types</option>
            <option value="PDF">PDF</option>
            <option value="DOCUMENT">Document</option>
            <option value="VIDEO">Video</option>
            <option value="ZIP">ZIP</option>
          </select>
        </div>

        {/* Resources Grid */}
        {filteredResources.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.map((resource) => {
              const webinar = webinars.find(w => w.id === resource.webinarId);
              const FileIcon = getFileIcon(resource.type);
              
              return (
                <div
                  key={resource.id}
                  className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/30">
                      <FileIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <span className="px-2 py-1 text-xs rounded-full bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400">
                      {resource.type}
                    </span>
                  </div>

                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    {resource.title}
                  </h3>

                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                    {webinar?.title || 'Unknown Webinar'}
                  </p>

                  {resource.description && (
                    <p className="text-xs text-gray-500 dark:text-gray-500 mb-3 line-clamp-2">
                      {resource.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-sm mb-4">
                    <span className="text-gray-500 dark:text-gray-500">{resource.fileSize}</span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleOpenResource(resource)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Open
                    </button>
                    <button
                      onClick={() => handleDownloadResource(resource)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : myRegistrations.length > 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-12">
            <EmptyState
              icon={Search}
              title="No resources found"
              description="Try adjusting your search or filter criteria"
            />
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-12">
            <EmptyState
              icon={Lock}
              title="No resources available"
              description="Register for webinars to access their resources"
              action={
                <a
                  href="/user/webinars"
                  className="px-4 py-2 rounded-xl text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                >
                  Browse Webinars
                </a>
              }
            />
          </div>
        )}
      </div>
    </UserLayout>
  );
};

export default MyResources;
