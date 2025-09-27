export const profile = {
  name: 'Sarah Chen',
  headline: 'Senior Solar Rep',
  location: 'Austin, TX',
  avatar: '/avatars/sarah.png',
  stats: { installs: 472, revenue: 1020000, blitzes: 18 },
  metrics: [
    { key:'revenue', label:'Revenue', type:'currency' as const, value:1000000 },
    { key:'installs', label:'Installs', type:'count' as const, value:472 },
    { key:'policies', label:'Policies Sold', type:'count' as const, value:186 },
    { key:'acv', label:'Avg Contract Value', type:'currency' as const, value:1850 }
  ],
  about: { 
    bio: 'Door-to-door solar closer.',
    exp: 'Sunrun, Vivint',
    goals: 'Hit Golden Door'
  },
  strength: 78,
  badges: ['Rookie of Month', 'Top Closer', 'Team Lead'],
  milestones: [
    { date: '2025-08-02', text: '100 installs YTD' },
    { date: '2025-07-15', text: '$250k quarter revenue' }
  ],
  gallery: [
    { img: '/gallery/win1.jpg', caption: 'Phoenix Blitz – 18 installs' },
    { img: '/gallery/win2.jpg', caption: 'Team dinner' },
    { img: '/gallery/win3.jpg', caption: 'Golden Door push' }
  ]
};