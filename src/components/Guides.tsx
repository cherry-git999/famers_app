import React, { useState } from 'react';
import { useI18n } from '../i18n';
import { BookOpen, Play, ChevronRight, WifiOff, ArrowLeft, Search } from 'lucide-react';

const mockGuides = [
  {
    id: 2,
    title: 'Panchagavya',
    category: 'Seed Treatment',
    difficulty: 'Easy',
    description: 'Five-cow-product growth booster',
    steps: 7,
  },
  {
    id: 1,
    title: 'Neem Oil Spray ',
    category: 'Organic Sprays',
    difficulty: 'Easy',
    description: 'Natural pest control remedy',
    steps: 5,
  },
  {
    id: 6,
    title: 'Beejamrutha',
    category: 'Seed Treatment',
    difficulty: 'Medium',
    description: 'Natural seed treatment solution',
    steps: 7,
  },
   {
    id: 7,
    title: 'Trichoderma',
    category: 'Seed Treatment',
    difficulty: 'Medium',
    description: 'Seed treatment microbial solution',
    steps: 7,
  },
  {
    id: 5,
    title: 'Garlic-Chilli Extract',
    category: 'Organic Sprays',
    difficulty: 'Medium',
    description: 'Organic insect repellent spray',
    steps: 5,
  },
  {
    id: 8,
    title: 'Crop Rotation',
    category: 'Soil Treatment',
    difficulty: 'Easy',
    description: 'Traditional bio-pesticide solution',
    steps: 4,
  },
  {
    id: 3,
    title: 'Manure',
    category: 'Soil Treatment',
    difficulty: 'Easy',
    description: 'Animal waste used fertilizer',
    steps: 4,
  },
  {
    id: 9,
    title: 'Compost',
    category: 'Soil Treatment',
    difficulty: 'Easy',
    description: 'Decomposed organic waste fertilizer',
    steps: 4,
  },
  {
    id: 4,
    title: 'Cow-Urine Mixture',
    category: 'Organic Sprays',
    difficulty: 'Medium',
    description: 'Traditional bio-pesticide solution',
    steps: 5,
  },
];

const mockGuideDetails = {
  title: 'Neem Oil Pest Control',
  description: 'An effective organic solution to control common pests without harmful chemicals',
  steps: [
    {
      number: 1,
      title: 'Gather Materials',
      description: 'Collect neem oil, water, and a spray bottle. Use pure neem oil for best results.',
      videoUrl: 'https://res.cloudinary.com/dzhicz6yl/video/upload/v1759858376/clip_1_bfpsn8.mp4', 
      hasAudio: true,
    },
    {
      number: 2,
      title: 'Mix Solution',
      description: 'Add 2 tablespoons of neem oil to 1 liter of water. Mix thoroughly.',
      videoUrl: 'https://res.cloudinary.com/dzhicz6yl/video/upload/v1759858384/clip_2_bcgthl.mp4',
      hasAudio: true,
    },
    {
      number: 3,
      title: 'Add Soap (Optional)',
      description: 'Add a few drops of mild organic soap to help the oil mix with water.',
      videoUrl: 'https://res.cloudinary.com/dzhicz6yl/video/upload/v1759858386/clip_3_wgxsyv.mp4',
      hasAudio: true,
    },
    {
      number: 4,
      title: 'Apply to Plants',
      description: 'Spray on affected plants, covering both top and bottom of leaves.',
      videoUrl: 'https://res.cloudinary.com/dzhicz6yl/video/upload/v1759858387/clip_4_tad7ex.mp4',
      hasAudio: true,
    },
    {
      number: 5,
      title: 'Repeat Treatment',
      description: 'Reapply every 7-10 days until pests are controlled.',
      videoUrl: 'https://res.cloudinary.com/dzhicz6yl/video/upload/v1759858390/clip_5_owu8jp.mp4',
      hasAudio: true,
    },
  ],
};

export default function Guides() {
  const { t } = useI18n();
  const [selectedGuide, setSelectedGuide] = useState<number | null>(null);
  const [playingAudio, setPlayingAudio] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['All', 'Organic Sprays', 'Seed Treatment', 'Soil Treatment', 'Harvesting'];

  const handlePlayAudio = (stepNumber: number) => {
    setPlayingAudio(playingAudio === stepNumber ? null : stepNumber);
  };

  const filteredGuides = mockGuides.filter((guide) => {
    const matchesCategory = selectedCategory === 'All' || guide.category === selectedCategory;
    const matchesSearch =
      guide.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      guide.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (selectedGuide) {
    return (
      <div className="min-h-screen bg-primary-50">
        {/* Header */}
        <div className="bg-primary-500 text-white px-4 pt-12 pb-4">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setSelectedGuide(null)}
              className="flex items-center gap-2 text-primary-100 hover:text-white"
            >
              <ArrowLeft size={20} />
              <span>Back</span>
            </button>
            <div className="flex items-center gap-2 bg-primary-100 text-primary-500 px-3 py-1 rounded-full text-sm font-semibold">
              <WifiOff size={14} />
              <span>Available Offline</span>
            </div>
          </div>
        </div>

        <div className="max-w-2xl mx-auto">
          {/* Guide Title */}
          <div className="card m-4">
            <h1 className="text-2xl font-bold text-primary-500 mb-2">Panchagavya</h1>
             <p className="text-gray-600 mb-4">Enter your guide details here. This text will appear directly in the output.</p>
            <div className="flex items-center gap-4 text-sm text-secondary-500">
              <span>{mockGuideDetails.steps.length} Steps</span>
              <span>•</span>
              <span>15 mins</span>
            </div>
          </div>

          {/* Steps */}
          <div className="px-4 space-y-4">
            {mockGuideDetails.steps.map((step) => (
              <div key={step.number} className="card">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-primary-500 text-white rounded-full flex items-center justify-center font-bold">
                    {step.number}
                  </div>
                  <h3 className="text-lg font-bold text-primary-500">{step.title}</h3>
                </div>

                <video
                  controls
                  className="w-full h-48 object-cover rounded-lg mb-4"
                >
                  <source src={step.videoUrl} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>

                <p className="text-gray-700 mb-4">{step.description}</p>

                {step.hasAudio && (
                  <button
                    onClick={() => handlePlayAudio(step.number)}
                    className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-semibold transition-colors ${
                      playingAudio === step.number
                        ? 'bg-primary-500 text-white'
                        : 'bg-primary-100 text-primary-500 hover:bg-primary-200'
                    }`}
                  >
                    <Play size={20} />
                    <span>
                      {playingAudio === step.number
                        ? 'Playing Audio (Telugu)'
                        : 'Play Audio (Telugu)'}
                    </span>
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Completion Message */}
          <div className="m-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-800 text-center font-medium">
              Remember to log your results in the "My Logs" tab to track effectiveness!
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-50">
      {/* Header */}
      <div className="bg-primary-500 text-white px-4 pt-12 pb-6">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">{t('solutionsTitle')}</h1>
        <p className="text-primary-100 text-sm sm:text-base">
          {t('solutionsDesc')}
        </p>
      </div>

      <div className="max-w-2xl mx-auto">
        {/* Offline Banner */}
        <div className="bg-primary-100 text-primary-500 px-4 py-3 flex items-center justify-center gap-2">
          <WifiOff size={18} />
          <span className="font-semibold">All guides work offline</span>
        </div>

        {/* 🔍 Search Bar */}
        <div className="p-4 pb-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-primary-400" size={18} />
            <input
              type="text"
              placeholder="Search guides..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm"
            />
          </div>
        </div>

        {/* Categories */}
        <div className="p-4">
          <h2 className="text-lg font-bold text-primary-500 mb-3">Browse by Category</h2>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === category
                    ? 'bg-primary-500 text-white'
                    : 'bg-white text-primary-500 border border-gray-200 hover:bg-primary-50'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Guides List */}
        <div className="px-4 space-y-3">
          <h2 className="text-lg font-bold text-primary-500 mb-3">Popular Guides</h2>
          {filteredGuides.length > 0 ? (
            filteredGuides.map((guide) => (
              <button
                key={guide.id}
                onClick={() => setSelectedGuide(guide.id)}
                className="w-full card hover:shadow-md transition-shadow text-left"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <BookOpen size={28} className="text-primary-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-primary-500 mb-1">{guide.title}</h3>
                    <p className="text-gray-600 text-sm mb-2">{guide.description}</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs">
                        {guide.category}
                      </span>
                      <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs">
                        {guide.steps} steps
                      </span>
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${
                          guide.difficulty === 'Easy'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {guide.difficulty}
                      </span>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-secondary-500 flex-shrink-0" />
                </div>
              </button>
            ))
          ) : (
            <p className="text-center text-gray-500 text-sm">No guides found matching your search.</p>
          )}
        </div>
      </div>
    </div>
  );
}
