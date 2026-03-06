/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Pets, 
  LocationOn, 
  Schedule, 
  Favorite, 
  Refresh, 
  ExpandMore, 
  ChevronLeft, 
  ChevronRight, 
  Notifications, 
  Settings, 
  AddCircle, 
  Chat, 
  Download, 
  CheckCircle, 
  VerifiedUser,
  Person,
  Home,
  Task,
  PendingActions,
  Cancel,
  Report,
  Share,
  AlternateEmail,
  QrCode2,
  Assignment
} from '@mui/icons-material'; // Using Material Icons as per the original HTML style
import { motion, AnimatePresence } from 'motion/react';
import { MOCK_CHATS } from './constants';
import { Pet, PetStatus, Species, Gender, Application, ApplicationStatus, ChatSession, Message } from './types';
import { fetchPets, fetchApplications, createPet, updatePetStatus, hidePet, updateApplicationStatus, createApplication, User, registerUser, fetchFavorites, toggleFavoriteApi } from './api';

// Navigation state
type View = 'home' | 'pet-management' | 'application-management' | 'application-detail' | 'user-profile' | 'chat' | 'application-form' | 'pet-detail' | 'adoption-process' | 'my-applications' | 'pet-form';
type Role = 'adopter' | 'provider';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('home');
  const [role, setRole] = useState<Role>('adopter');
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [selectedPetForApplication, setSelectedPetForApplication] = useState<Pet | null>(null);
  const [selectedPetForDetail, setSelectedPetForDetail] = useState<Pet | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [adopterApplications, setAdopterApplications] = useState<Application[]>([]);
  const [providerApplications, setProviderApplications] = useState<Application[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);

  useEffect(() => {
    fetchPets().then(data => setPets(data)).catch(err => {
      console.error(err);
      if (err.message.includes('未配置') || err.message.includes('失败')) {
        alert('无法加载宠物数据：' + err.message + '\n请检查是否配置了 .env 文件并重启服务！');
      }
    });

    fetchApplications().then(data => {
      setProviderApplications(data);
      setAdopterApplications(data);
    }).catch(console.error);
  }, []);

  const navigateTo = (view: View, data?: any) => {
    if (role === 'provider' && (view === 'home' || view === 'adoption-process' || view === 'my-applications')) {
      setCurrentView('pet-management');
      return;
    }
    setCurrentView(view);
    if (view === 'application-detail' && data) setSelectedApplication(data);
    if (view === 'application-form' && data) setSelectedPetForApplication(data);
    if (view === 'pet-detail' && data) setSelectedPetForDetail(data);
  };

  const toggleRole = () => {
    const newRole = role === 'adopter' ? 'provider' : 'adopter';
    setRole(newRole);
    if (newRole === 'provider') {
      setCurrentView('pet-management');
    } else {
      setCurrentView('home');
    }
    alert(`已切换为${newRole === 'adopter' ? '领养者' : '送养者'}模式`);
  };

  const handleToggleFavorite = async (petId: string) => {
    if (!currentUser) return;
    const isFav = favorites.includes(petId);
    try {
      await toggleFavoriteApi(currentUser.email, petId, isFav);
      if (isFav) {
        setFavorites(prev => prev.filter(id => id !== petId));
      } else {
        setFavorites(prev => [...prev, petId]);
      }
    } catch (err) {
      console.error(err);
      alert('操作失败，请重试');
    }
  };

  if (!currentUser) {
    return <LoginView onLogin={(user) => {
      setCurrentUser(user);
      fetchFavorites(user.email).then(setFavorites).catch(console.error);
    }} />
  }

  return (
    <div className="bg-stone-50 text-slate-900 min-h-screen font-sans">
      <Header 
        currentView={currentView} 
        navigateTo={navigateTo} 
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        role={role}
        toggleRole={toggleRole}
      />
      
      <main className="max-w-[1440px] mx-auto">
        <AnimatePresence mode="wait">
          {currentView === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <HomeView 
                searchQuery={searchQuery} 
                navigateTo={navigateTo} 
                pets={pets} 
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
              />
            </motion.div>
          )}
          {currentView === 'pet-detail' && selectedPetForDetail && (
            <motion.div
              key="pet-detail"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
            >
              <PetDetailView pet={selectedPetForDetail} navigateTo={navigateTo} />
            </motion.div>
          )}
          {currentView === 'adoption-process' && (
            <motion.div
              key="adoption-process"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <AdoptionProcessView onBack={() => navigateTo('home')} />
            </motion.div>
          )}
          {currentView === 'pet-management' && role === 'provider' && (
            <motion.div
              key="pet-management"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <PetManagementView 
                navigateTo={navigateTo} 
                pets={pets}
                setPets={setPets}
              />
            </motion.div>
          )}
          {currentView === 'pet-form' && role === 'provider' && (
            <motion.div
              key="pet-form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <PetFormView 
                onBack={() => navigateTo('pet-management')}
                onSubmit={(newPet) => {
                  createPet(newPet).then(pet => {
                    setPets(prev => [pet, ...prev]);
                    navigateTo('pet-management');
                    alert('宠物发布成功！');
                  }).catch(err => {
                    console.error('发布失败', err);
                    alert(`发布失败：${err.message || '请确保后端服务已启动并配置了 Supabase'}`);
                  });
                }}
              />
            </motion.div>
          )}
          {currentView === 'application-management' && role === 'provider' && (
            <motion.div
              key="application-management"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full"
            >
              <ApplicationManagementView 
                applications={providerApplications}
                onSelectApp={(app) => navigateTo('application-detail', app)} 
              />
            </motion.div>
          )}
          {currentView === 'application-detail' && selectedApplication && role === 'provider' && (
            <motion.div
              key="application-detail"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full"
            >
              <ApplicationDetailView 
                application={selectedApplication} 
                onBack={() => navigateTo('application-management')}
                navigateTo={navigateTo}
                onUpdateStatus={(id, status) => {
                  updateApplicationStatus(id, status).then(() => {
                    setProviderApplications(prev => prev.map(a => a.id === id ? { ...a, status: status as ApplicationStatus } : a));
                    setSelectedApplication(prev => prev ? { ...prev, status: status as ApplicationStatus } : null);
                    alert(`申请状态已更新为：${status}`);
                  }).catch(console.error);
                }}
                pets={pets}
              />
            </motion.div>
          )}
          {currentView === 'user-profile' && (
            <motion.div
              key="user-profile"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <UserProfileView navigateTo={navigateTo} role={role} />
            </motion.div>
          )}
          {currentView === 'chat' && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <ChatView navigateTo={navigateTo} />
            </motion.div>
          )}
          {currentView === 'my-applications' && role === 'adopter' && (
            <motion.div
              key="my-applications"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <AdopterApplicationsView 
                applications={adopterApplications} 
                navigateTo={navigateTo}
              />
            </motion.div>
          )}
          {currentView === 'application-form' && selectedPetForApplication && (
            <motion.div
              key="application-form"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
            >
              <ApplicationFormView 
                pet={selectedPetForApplication} 
                onCancel={() => navigateTo('home')} 
                onSubmit={(app) => {
                  createApplication(app).then(newApp => {
                    setAdopterApplications(prev => [newApp, ...prev]);
                    navigateTo('my-applications');
                  }).catch(console.error);
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}

function Header({ 
  currentView, 
  navigateTo, 
  searchQuery, 
  setSearchQuery,
  role,
  toggleRole
}: { 
  currentView: View, 
  navigateTo: (v: View) => void,
  searchQuery: string,
  setSearchQuery: (s: string) => void,
  role: Role,
  toggleRole: () => void
}) {
  return (
    <header className="flex items-center justify-between border-b border-orange-500/10 px-10 py-4 bg-white sticky top-0 z-50 shadow-sm">
      <div className="flex items-center gap-12">
        <div className="flex items-center gap-3 text-orange-500 cursor-pointer" onClick={() => navigateTo(role === 'adopter' ? 'home' : 'pet-management')}>
          <div className="size-8">
            <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
              <path d="M42.4379 44C42.4379 44 36.0744 33.9038 41.1692 24C46.8624 12.9336 42.2078 4 42.2078 4L7.01134 4C7.01134 4 11.6577 12.932 5.96912 23.9969C0.876273 33.9029 7.27094 44 7.27094 44L42.4379 44Z" fill="currentColor"></path>
            </svg>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">宠友</h2>
        </div>
        <nav className="flex items-center gap-8">
          {role === 'adopter' && (
            <>
              <button 
                onClick={() => navigateTo('home')}
                className={`text-base font-semibold transition-colors ${currentView === 'home' ? 'text-orange-500 border-b-2 border-orange-500 pb-1' : 'text-slate-600 hover:text-orange-500'}`}
              >
                领养宠物
              </button>
              <button 
                onClick={() => navigateTo('my-applications')}
                className={`text-base font-semibold transition-colors ${currentView === 'my-applications' ? 'text-orange-500 border-b-2 border-orange-500 pb-1' : 'text-slate-600 hover:text-orange-500'}`}
              >
                我的申请
              </button>
            </>
          )}
          {role === 'provider' && (
            <>
              <button 
                onClick={() => navigateTo('pet-management')}
                className={`text-base font-medium transition-colors ${currentView === 'pet-management' ? 'text-orange-500 border-b-2 border-orange-500 pb-1' : 'text-slate-600 hover:text-orange-500'}`}
              >
                宠物管理
              </button>
              <button 
                onClick={() => navigateTo('application-management')}
                className={`text-base font-medium transition-colors ${currentView === 'application-management' ? 'text-orange-500 border-b-2 border-orange-500 pb-1' : 'text-slate-600 hover:text-orange-500'}`}
              >
                申请管理
              </button>
            </>
          )}
        </nav>
      </div>
      <div className="flex flex-1 justify-end gap-6 items-center">
        <button 
          onClick={toggleRole}
          className="text-xs font-bold px-3 py-1.5 rounded-lg bg-orange-50 text-orange-600 border border-orange-200 hover:bg-orange-100 transition-colors"
        >
          切换为{role === 'adopter' ? '送养者' : '领养者'}
        </button>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-orange-500 text-sm" />
          <input 
            className="w-full bg-orange-500/10 border-none rounded-xl py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-orange-500/20"
            placeholder="搜索宠物品种..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigateTo('chat')}
            className="flex items-center justify-center rounded-xl size-10 bg-orange-500/10 text-orange-500 hover:bg-orange-500/20 transition-all"
          >
            <Chat className="text-xl" />
          </button>
          <button 
            onClick={() => navigateTo('user-profile')}
            className="size-10 rounded-full bg-cover bg-center border-2 border-white shadow-sm cursor-pointer" 
            style={{ backgroundImage: 'url(https://picsum.photos/seed/user/100/100)' }}
          ></button>
        </div>
      </div>
    </header>
  );
}

function HomeView({ searchQuery, navigateTo, pets, favorites, onToggleFavorite }: { searchQuery: string, navigateTo: (view: View, data?: any) => void, pets: Pet[], favorites: string[], onToggleFavorite: (id: string) => void }) {
  const [speciesFilter, setSpeciesFilter] = useState<string>('全部物种');
  const [genderFilter, setGenderFilter] = useState<string>('不限');
  const [districtFilter, setDistrictFilter] = useState<string>('全北京');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredPets = pets.filter(pet => {
    const matchesSearch = pet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pet.breed.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pet.district.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSpecies = speciesFilter === '全部物种' || 
      (speciesFilter === '狗狗' && pet.species === Species.DOG) ||
      (speciesFilter === '猫咪' && pet.species === Species.CAT);
    
    const matchesGender = genderFilter === '不限' || 
      (genderFilter === '公' && pet.gender === Gender.MALE) ||
      (genderFilter === '母' && pet.gender === Gender.FEMALE);
    
    const matchesDistrict = districtFilter === '全北京' || pet.district === districtFilter;

    return matchesSearch && matchesSpecies && matchesGender && matchesDistrict;
  });

  const petsPerPage = 6;
  const totalPages = Math.ceil(filteredPets.length / petsPerPage);
  const displayedPets = filteredPets.slice((currentPage - 1) * petsPerPage, currentPage * petsPerPage);

  const resetFilters = () => {
    setSpeciesFilter('全部物种');
    setGenderFilter('不限');
    setDistrictFilter('全北京');
    setCurrentPage(1);
  };

  const scrollToPets = () => {
    const element = document.getElementById('pet-grid-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="px-10 py-8">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-orange-100 to-orange-50 h-[420px] flex items-center mb-12">
        <div className="relative z-10 pl-16 w-1/2 flex flex-col gap-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/80 rounded-full w-fit backdrop-blur-sm">
            <span className="text-orange-500 text-xs font-bold uppercase tracking-wider">北京领养中心</span>
          </div>
          <h1 
            className="text-slate-900 text-6xl font-black leading-[1.1] tracking-tight cursor-pointer hover:text-orange-600 transition-colors"
            onClick={scrollToPets}
          >
            给流浪的它<br /><span className="text-orange-500">一个温暖的家</span>
          </h1>
          <p className="text-slate-600 text-lg max-w-md leading-relaxed">
            在北京，数千只可爱的猫咪和狗狗正在寻找陪伴它们一生的主人。领养代替购买，开启您的陪伴之旅。
          </p>
          <div className="flex gap-4">
            <button 
              onClick={scrollToPets}
              className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-xl shadow-orange-500/30 transition-all transform hover:-translate-y-1"
            >
              立即寻找伙伴
            </button>
            <button 
              onClick={() => navigateTo('adoption-process')}
              className="bg-white border-2 border-orange-500/20 px-8 py-4 rounded-xl font-bold text-lg hover:border-orange-500/40 transition-all"
            >
              了解流程
            </button>
          </div>
        </div>
        <div className="absolute right-0 top-0 h-full w-[55%] bg-center bg-cover bg-no-repeat rounded-l-[4rem]" style={{ backgroundImage: 'url(https://lh3.googleusercontent.com/aida-public/AB6AXuB1yuElStSOmEdbbchAAF_GSb2yXYl7gDhSekPKPGkyklG2ie6o2boZIGIKLWecltwRoWg7Fr4N5d3wX_RlfJMS6A37-a2Deri2iT4vXVHLDV4Cl6g3x71b4Zi2AnQaitjEU2J848OofX_6nFvujs9bFnL7T82zn0irY8m9yFrAQIRiigs29i64ycTify336LpgsufKt4apINQpMmHEtQibv2TTOeXWJSntBDwqmwnbwAkYZ6jTWBNrEe-hPeLh45SiWzmla40uVL0)' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 to-transparent"></div>
        </div>
      </div>

      <div className="flex gap-10" id="pet-grid-section">
        {/* Sidebar Filters */}
        <aside className="w-72 flex-shrink-0">
          <div className="bg-white p-6 rounded-2xl border border-orange-500/5 shadow-sm sticky top-28">
            <div className="flex items-center gap-2 mb-6">
              <Refresh className="text-orange-500" />
              <h3 className="text-xl font-bold">筛选条件</h3>
            </div>
            <div className="space-y-8">
              <div>
                <label className="text-sm font-bold text-slate-400 mb-3 block uppercase tracking-wide">宠物物种</label>
                <div className="space-y-2">
                  <FilterOption 
                    label="全部物种" 
                    active={speciesFilter === '全部物种'} 
                    onClick={() => setSpeciesFilter('全部物种')}
                    icon={<Pets />} 
                  />
                  <FilterOption 
                    label="狗狗" 
                    active={speciesFilter === '狗狗'} 
                    onClick={() => setSpeciesFilter('狗狗')}
                    icon={<Pets />} 
                  />
                  <FilterOption 
                    label="猫咪" 
                    active={speciesFilter === '猫咪'} 
                    onClick={() => setSpeciesFilter('猫咪')}
                    icon={<Pets />} 
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-bold text-slate-400 mb-3 block uppercase tracking-wide">性别</label>
                <div className="grid grid-cols-3 gap-2">
                  <button 
                    onClick={() => setGenderFilter('不限')}
                    className={`py-2 px-2 rounded-lg text-xs font-bold border transition-all ${genderFilter === '不限' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' : 'bg-slate-100 text-slate-600 border-transparent hover:bg-orange-500/5'}`}
                  >
                    不限
                  </button>
                  <button 
                    onClick={() => setGenderFilter('公')}
                    className={`py-2 px-2 rounded-lg text-xs font-bold border transition-all ${genderFilter === '公' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' : 'bg-slate-100 text-slate-600 border-transparent hover:bg-orange-500/5'}`}
                  >
                    公
                  </button>
                  <button 
                    onClick={() => setGenderFilter('母')}
                    className={`py-2 px-2 rounded-lg text-xs font-bold border transition-all ${genderFilter === '母' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' : 'bg-slate-100 text-slate-600 border-transparent hover:bg-orange-500/5'}`}
                  >
                    母
                  </button>
                </div>
              </div>
              <div>
                <label className="text-sm font-bold text-slate-400 mb-3 block uppercase tracking-wide">所在地区</label>
                <div className="relative">
                  <LocationOn className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
                  <select 
                    value={districtFilter}
                    onChange={(e) => setDistrictFilter(e.target.value)}
                    className="w-full bg-slate-100 border-none rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-orange-500 focus:ring-2 appearance-none"
                  >
                    <option>全北京</option>
                    <option>朝阳区</option>
                    <option>海淀区</option>
                    <option>西城区</option>
                    <option>东城区</option>
                  </select>
                </div>
              </div>
            </div>
            <button 
              onClick={resetFilters}
              className="w-full mt-10 bg-slate-900 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors shadow-lg"
            >
              <Refresh className="text-sm" /> 重置筛选
            </button>
          </div>
        </aside>

        {/* Pet Grid */}
        <div className="flex-grow">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-black">发现您的新家人</h2>
              <p className="text-slate-500 mt-1">当前共有 {filteredPets.length} 只待领养宠物</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-400">排序方式:</span>
              <button className="flex items-center gap-2 font-bold text-sm bg-white px-4 py-2 rounded-lg border border-slate-200">
                最新发布 <ExpandMore className="text-base" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayedPets.length > 0 ? (
              displayedPets.map(pet => (
                <PetCard 
                  key={pet.id} 
                  pet={pet} 
                  isFavorite={favorites.includes(pet.id)}
                  onToggleFavorite={() => onToggleFavorite(pet.id)}
                  onApply={() => navigateTo('application-form', pet)}
                  onViewDetails={() => navigateTo('pet-detail', pet)}
                />
              ))
            ) : (
              <div className="col-span-full py-20 text-center">
                <div className="size-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                  <Search className="text-slate-300 text-4xl" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">未找到匹配的宠物</h3>
                <p className="text-slate-500 mt-2">尝试调整筛选条件或搜索关键词</p>
              </div>
            )}
          </div>
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-16 flex justify-center gap-2">
              <button 
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className={`size-12 rounded-xl flex items-center justify-center bg-white border border-slate-200 transition-colors ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : 'text-slate-400 hover:text-orange-500'}`}
              >
                <ChevronLeft />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button 
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`size-12 rounded-xl flex items-center justify-center font-bold transition-all ${currentPage === page ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'bg-white border border-slate-200 text-slate-600 hover:border-orange-500/40'}`}
                >
                  {page}
                </button>
              ))}
              <button 
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className={`size-12 rounded-xl flex items-center justify-center bg-white border border-slate-200 transition-colors ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : 'text-slate-400 hover:text-orange-500'}`}
              >
                <ChevronRight />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PetCard({ pet, isFavorite, onToggleFavorite, onApply, onViewDetails }: { pet: Pet, isFavorite: boolean, onToggleFavorite: () => void, onApply: () => void, onViewDetails: () => void }) {
  return (
    <div className="group bg-white rounded-[1.5rem] overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-orange-500/5 transition-all transform hover:-translate-y-2">
      <div className="relative h-64 overflow-hidden">
        <img className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" src={pet.imageUrl} alt={pet.name} />
        <div className="absolute top-4 left-4 flex gap-2">
          <span className="bg-orange-500 text-white text-[10px] font-black uppercase px-2 py-1 rounded-md">{pet.status}</span>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          className={`absolute top-4 right-4 size-10 rounded-full flex items-center justify-center transition-colors shadow-lg ${isFavorite ? 'bg-orange-500 text-white' : 'bg-white/50 backdrop-blur-md text-white hover:bg-orange-500'}`}
        >
          <Favorite />
        </button>
      </div>
      <div className="p-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xl font-bold group-hover:text-orange-500 transition-colors">{pet.name}</h3>
          <span className="text-slate-400 text-xs flex items-center gap-1">
            <Schedule className="text-sm" /> 2天前
          </span>
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="bg-orange-500/10 text-orange-500 text-xs font-bold px-2.5 py-1 rounded-full">{pet.breed}</span>
          <span className="bg-blue-50 text-blue-500 text-xs font-bold px-2.5 py-1 rounded-full">{pet.gender} · {pet.age}</span>
          {pet.tags.map(tag => (
            <span key={tag} className="bg-green-50 text-green-500 text-xs font-bold px-2.5 py-1 rounded-full">{tag}</span>
          ))}
        </div>
          <div className="flex items-center justify-between pt-4 border-t border-slate-50">
            <div className="flex items-center gap-2 text-slate-500 text-sm">
              <LocationOn className="text-lg" /> {pet.district} · {pet.location}
            </div>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onViewDetails();
              }}
              className="text-orange-500 font-bold text-sm hover:underline"
            >
              查看详情 →
            </button>
          </div>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onApply();
            }}
            className="w-full mt-4 bg-orange-500 text-white py-2 rounded-xl font-bold text-sm hover:bg-orange-600 transition-colors"
          >
            申请领养
          </button>
      </div>
    </div>
  );
}

function FilterOption({ label, active, icon, onClick }: { label: string, active?: boolean, icon: React.ReactNode, onClick: () => void }) {
  return (
    <label 
      onClick={onClick}
      className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-colors group ${active ? 'bg-orange-500/10 border border-orange-500/20' : 'hover:bg-slate-50'}`}
    >
      <div className="flex items-center gap-3">
        <span className={`${active ? 'text-orange-500' : 'text-slate-400 group-hover:text-orange-500'}`}>{icon}</span>
        <span className={`${active ? 'font-bold text-orange-500' : 'font-medium'}`}>{label}</span>
      </div>
      <div className={`size-4 rounded-full border-2 ${active ? 'border-orange-500 bg-white border-4' : 'border-slate-200 bg-white'}`}></div>
    </label>
  );
}

function PetManagementView({ 
  navigateTo, 
  pets, 
  setPets 
}: { 
  navigateTo: (view: View, data?: any) => void,
  pets: Pet[],
  setPets: React.Dispatch<React.SetStateAction<Pet[]>>
}) {
  const [activeTab, setActiveTab] = useState<'all' | 'published' | 'pending' | 'adopted'>('all');

  const handleHide = (id: string) => {
    if (confirm('确定要隐藏这只宠物吗？')) {
      hidePet(id).then(() => {
        setPets(prev => prev.filter(p => p.id !== id));
      }).catch(console.error);
    }
  };

  const handleMarkAdopted = (id: string) => {
    const pet = pets.find(p => p.id === id);
    if (!pet) return;
    const isAdopted = pet.status === PetStatus.ADOPTED;
    const newStatus = isAdopted ? PetStatus.ADOPTABLE : PetStatus.ADOPTED;
    
    updatePetStatus(id, newStatus).then(() => {
      setPets(prev => prev.map(p => {
        if (p.id === id) {
          return { ...p, status: newStatus };
        }
        return p;
      }));
      alert('状态更新成功！');
    }).catch(console.error);
  };

  const filteredPets = pets.filter(pet => {
    if (activeTab === 'all') return true;
    if (activeTab === 'published') return pet.status === PetStatus.ADOPTABLE || pet.status === PetStatus.URGENT;
    if (activeTab === 'pending') return pet.status === PetStatus.PENDING;
    if (activeTab === 'adopted') return pet.status === PetStatus.ADOPTED;
    return true;
  });

  const counts = {
    all: pets.length,
    published: pets.filter(p => p.status === PetStatus.ADOPTABLE || p.status === PetStatus.URGENT).length,
    pending: pets.filter(p => p.status === PetStatus.PENDING).length,
    adopted: pets.filter(p => p.status === PetStatus.ADOPTED).length,
  };

  return (
    <div className="p-10">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black tracking-tight">宠物管理</h1>
          <p className="text-slate-500 mt-1">管理您发布的待领养宠物信息及进度</p>
        </div>
        <button 
          onClick={() => navigateTo('pet-form')}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-orange-500/20 transition-all"
        >
          <AddCircle /> 发布新宠物
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="flex border-b border-slate-200 px-4">
          <button 
            onClick={() => setActiveTab('all')}
            className={`${activeTab === 'all' ? 'border-b-2 border-orange-500 text-orange-500' : 'text-slate-500 hover:text-slate-700'} px-6 py-4 text-sm font-bold transition-all`}
          >
            全部 {counts.all}
          </button>
          <button 
            onClick={() => setActiveTab('published')}
            className={`${activeTab === 'published' ? 'border-b-2 border-orange-500 text-orange-500' : 'text-slate-500 hover:text-slate-700'} px-6 py-4 text-sm font-bold transition-all`}
          >
            已发布 {counts.published}
          </button>
          <button 
            onClick={() => setActiveTab('pending')}
            className={`${activeTab === 'pending' ? 'border-b-2 border-orange-500 text-orange-500' : 'text-slate-500 hover:text-slate-700'} px-6 py-4 text-sm font-bold transition-all`}
          >
            未发布 {counts.pending}
          </button>
          <button 
            onClick={() => setActiveTab('adopted')}
            className={`${activeTab === 'adopted' ? 'border-b-2 border-orange-500 text-orange-500' : 'text-slate-500 hover:text-slate-700'} px-6 py-4 text-sm font-bold transition-all`}
          >
            已领养 {counts.adopted}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="px-8 py-4">宠物信息</th>
                <th className="px-8 py-4">品种 / 年龄</th>
                <th className="px-8 py-4">状态</th>
                <th className="px-8 py-4">发布日期</th>
                <th className="px-8 py-4 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPets.map(pet => (
                <tr 
                  key={pet.id} 
                  className="hover:bg-slate-50/50 transition-colors cursor-pointer group"
                  onClick={() => navigateTo('pet-detail', pet)}
                >
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="size-14 rounded-xl bg-cover bg-center border border-slate-200" style={{ backgroundImage: `url(${pet.imageUrl})` }}></div>
                      <div>
                        <p className="font-bold text-slate-900 group-hover:text-orange-500 transition-colors">{pet.name}</p>
                        <p className="text-xs text-slate-500">ID: {pet.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-sm font-medium">{pet.breed}</p>
                    <p className="text-xs text-slate-500">{pet.age}</p>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                      (pet.status === PetStatus.ADOPTABLE || pet.status === PetStatus.URGENT) ? 'bg-green-100 text-green-700' :
                      pet.status === PetStatus.PENDING ? 'bg-amber-100 text-amber-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {(pet.status === PetStatus.ADOPTABLE || pet.status === PetStatus.URGENT) ? '已发布' : 
                       pet.status === PetStatus.PENDING ? '未发布' : '已领养'}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-sm text-slate-500">{pet.publishDate}</td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end gap-4" onClick={(e) => e.stopPropagation()}>
                      <button 
                        onClick={() => {
                          const newName = prompt('请输入新的宠物名称：', pet.name);
                          if (newName) {
                            setPets(prev => prev.map(p => p.id === pet.id ? { ...p, name: newName } : p));
                          }
                        }}
                        className="text-orange-500 font-bold text-sm hover:underline"
                      >
                        编辑
                      </button>
                      <button 
                        onClick={() => handleHide(pet.id)}
                        className="text-slate-400 hover:text-slate-600 font-medium text-sm"
                      >
                        隐藏
                      </button>
                      <button 
                        onClick={() => handleMarkAdopted(pet.id)}
                        className={`${pet.status === PetStatus.ADOPTED ? 'bg-slate-100 text-slate-500' : 'bg-orange-500/10 text-orange-500'} px-4 py-2 rounded-xl font-bold text-sm hover:opacity-80 transition-colors`}
                      >
                        {pet.status === PetStatus.ADOPTED ? '标记未领养' : '标记已领养'}
                      </button>
                    </div>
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

function PetFormView({ onBack, onSubmit }: { onBack: () => void, onSubmit: (pet: Pet) => void }) {
  const [formData, setFormData] = useState({
    name: '',
    species: Species.DOG,
    breed: '',
    age: '',
    gender: Gender.MALE,
    district: '朝阳区',
    location: '',
    description: '',
    tags: [] as string[]
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.breed || !formData.age || !formData.location) {
      alert('请填写完整信息');
      return;
    }

    const newPet: Pet = {
      id: `PET-${Date.now()}`,
      ...formData,
      status: PetStatus.PENDING,
      imageUrl: `https://picsum.photos/seed/${Date.now()}/400/400`,
      publishDate: new Date().toISOString().split('T')[0],
      tags: formData.tags.length > 0 ? formData.tags : ['待领养']
    };
    onSubmit(newPet);
  };

  return (
    <div className="p-10 max-w-3xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-orange-500 font-bold mb-8 transition-colors">
        <ChevronLeft /> 返回管理列表
      </button>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="bg-orange-500 p-8 text-white">
          <h2 className="text-3xl font-black">发布新宠物</h2>
          <p className="opacity-80 mt-2 font-medium">请填写宠物的详细信息，让它更快找到温暖的家</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-black text-slate-700 uppercase tracking-wider">宠物名称</label>
              <input 
                type="text" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-orange-500 focus:outline-none transition-all font-bold"
                placeholder="例如：糯米"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-black text-slate-700 uppercase tracking-wider">宠物品种</label>
              <input 
                type="text" 
                value={formData.breed}
                onChange={e => setFormData({...formData, breed: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-orange-500 focus:outline-none transition-all font-bold"
                placeholder="例如：金毛、英短"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-black text-slate-700 uppercase tracking-wider">种类</label>
              <select 
                value={formData.species}
                onChange={e => setFormData({...formData, species: e.target.value as Species})}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-orange-500 focus:outline-none transition-all font-bold"
              >
                <option value={Species.DOG}>狗狗</option>
                <option value={Species.CAT}>猫咪</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-black text-slate-700 uppercase tracking-wider">性别</label>
              <select 
                value={formData.gender}
                onChange={e => setFormData({...formData, gender: e.target.value as Gender})}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-orange-500 focus:outline-none transition-all font-bold"
              >
                <option value={Gender.MALE}>公</option>
                <option value={Gender.FEMALE}>母</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-black text-slate-700 uppercase tracking-wider">年龄</label>
              <input 
                type="text" 
                value={formData.age}
                onChange={e => setFormData({...formData, age: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-orange-500 focus:outline-none transition-all font-bold"
                placeholder="例如：3个月"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-black text-slate-700 uppercase tracking-wider">所在区域</label>
              <select 
                value={formData.district}
                onChange={e => setFormData({...formData, district: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-orange-500 focus:outline-none transition-all font-bold"
              >
                <option value="朝阳区">朝阳区</option>
                <option value="海淀区">海淀区</option>
                <option value="西城区">西城区</option>
                <option value="东城区">东城区</option>
                <option value="丰台区">丰台区</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-black text-slate-700 uppercase tracking-wider">详细地点</label>
              <input 
                type="text" 
                value={formData.location}
                onChange={e => setFormData({...formData, location: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-orange-500 focus:outline-none transition-all font-bold"
                placeholder="例如：某某小区"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-black text-slate-700 uppercase tracking-wider">宠物描述</label>
            <textarea 
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-orange-500 focus:outline-none transition-all font-bold min-h-[120px]"
              placeholder="介绍一下宠物的性格、健康状况等..."
            />
          </div>

          <div className="space-y-4">
            <label className="text-sm font-black text-slate-700 uppercase tracking-wider block">领养要求标签</label>
            <div className="flex flex-wrap gap-3">
              {['性格温顺', '已打疫苗', '已驱虫', '已绝育', '接受家访', '有养宠经验'].map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    const newTags = formData.tags.includes(tag) 
                      ? formData.tags.filter(t => t !== tag)
                      : [...formData.tags, tag];
                    setFormData({...formData, tags: newTags});
                  }}
                  className={`px-4 py-2 rounded-xl font-bold text-sm transition-all border-2 ${
                    formData.tags.includes(tag) 
                      ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-500/20' 
                      : 'bg-white border-slate-100 text-slate-500 hover:border-orange-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-orange-500 text-white py-5 rounded-2xl font-black text-xl hover:bg-orange-600 transition-all shadow-xl shadow-orange-500/20 transform hover:-translate-y-1 active:scale-95"
          >
            发布宠物信息
          </button>
        </form>
      </div>
    </div>
  );
}

function ApplicationManagementView({ 
  applications,
  onSelectApp
}: { 
  applications: Application[],
  onSelectApp: (app: Application) => void
}) {
  return (
    <div className="p-10 flex flex-col min-h-[calc(100vh-80px)]">
      <div className="mb-8">
        <h2 className="text-3xl font-black tracking-tight">管理申请</h2>
        <p className="text-slate-500 mt-2">查看并审核所有待处理的宠物领养申请记录</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-8 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">宠物名称</th>
                <th className="px-8 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">申请人</th>
                <th className="px-8 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">申请时间</th>
                <th className="px-8 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">状态与操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map(app => (
                <tr 
                  key={app.id} 
                  className="hover:bg-slate-50/50 transition-colors cursor-pointer" 
                  onClick={() => onSelectApp(app)}
                >
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="size-12 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500 font-bold text-lg">{app.petName[0]}</div>
                      <span className="font-bold text-slate-900">{app.petName}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-800">{app.applicantName}</span>
                      <span className="text-xs text-slate-500">{app.applicantEmail}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-sm text-slate-500">{app.applyTime}</td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end gap-4">
                      <span className={`text-xs font-bold px-3 py-1 rounded-lg ${
                        app.status === ApplicationStatus.PENDING ? 'bg-amber-100 text-amber-700' :
                        app.status === ApplicationStatus.APPROVED ? 'bg-green-100 text-green-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {app.status}
                      </span>
                      <button 
                        onClick={(e) => { e.stopPropagation(); onSelectApp(app); }}
                        className="text-orange-500 font-bold text-sm hover:underline whitespace-nowrap"
                      >
                        查看详情
                      </button>
                    </div>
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

function ApplicationDetailView({ 
  application, 
  onBack, 
  navigateTo,
  onUpdateStatus,
  pets
}: { 
  application: Application, 
  onBack: () => void, 
  navigateTo: (view: View) => void,
  onUpdateStatus: (id: string, status: ApplicationStatus) => void,
  pets: Pet[]
}) {
  const pet = pets.find(p => p.id === application.petId);
  const petImageUrl = pet?.imageUrl || "https://lh3.googleusercontent.com/aida-public/AB6AXuB1VHrIafW6Wi-2Nc70Dptmx5qSvj6Pfoz_Zz3dbuKAtUnX8_GNGpUogwlgioSDGB04rKDen4evhI3biE7b09rHms9kW4i9_txmz4x6X-ddriM6vCEVW1rVn15qYfIZK9PIpZwHb9eEDNmhfAFmLifSb9wWIVkyN4hMFEylvWnSrZY7sQJx1ypEhbUFlaIOGrYcDOWp4giL8HmDD7EiRUDxq2pUBgjTHyI5IEANPCkLVl1ljx87UGdzEtePd_6Lp5UdSmrwEqnECS4";

  return (
    <div className="flex flex-col bg-stone-50 min-h-[calc(100vh-80px)]">
      <div className="bg-white p-8 border-b border-orange-500/10">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 hover:text-orange-500 font-bold mb-6 transition-colors"
        >
          <ChevronLeft /> 返回申请列表
        </button>
        <div className="flex items-start justify-between">
          <div className="flex gap-6">
            <div className="relative">
              <div className="size-24 rounded-2xl overflow-hidden border-4 border-white shadow-xl">
                <img className="w-full h-full object-cover" src={petImageUrl} alt={application.petName} />
              </div>
              <div className="absolute -bottom-2 -right-2 bg-orange-500 text-white p-1 rounded-lg">
                <Favorite className="text-sm" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold">领养申请: {application.petName}</h1>
                <span className="px-3 py-1 bg-orange-500/10 text-orange-500 rounded-full text-xs font-bold uppercase">{application.id}</span>
              </div>
              <p className="text-slate-500 mt-1 flex items-center gap-1">
                <Schedule className="text-sm" /> 申请日期：{application.applyTime}
              </p>
              <div className="flex gap-4 mt-6">
                <button 
                  onClick={() => navigateTo('chat')}
                  className="flex-1 flex flex-col items-center justify-center gap-2 py-6 bg-orange-500 text-white rounded-2xl font-black hover:shadow-2xl hover:shadow-orange-500/40 transition-all transform hover:-translate-y-1"
                >
                  <Chat className="text-2xl" /> 
                  <span>联系申请人</span>
                </button>
                <button 
                  onClick={() => alert('正在导出申请人档案...')}
                  className="flex-1 flex flex-col items-center justify-center gap-2 py-6 bg-white border-2 border-slate-100 text-slate-700 rounded-2xl font-black hover:border-orange-500/20 hover:bg-orange-50/30 transition-all transform hover:-translate-y-1"
                >
                  <Download className="text-2xl" /> 
                  <span>导出档案</span>
                </button>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => onUpdateStatus(application.id, ApplicationStatus.REJECTED)}
              className="px-4 py-2 rounded-lg bg-red-50 text-red-600 font-bold border border-red-100 hover:bg-red-100 transition-colors"
            >
              驳回
            </button>
            <button 
              onClick={() => onUpdateStatus(application.id, ApplicationStatus.APPROVED)}
              className="px-4 py-2 rounded-lg bg-green-50 text-green-600 font-bold border border-green-100 hover:bg-green-100 transition-colors"
            >
              通过初审
            </button>
          </div>
        </div>
      </div>

      <div className="p-8 w-full space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <InfoCard title="基本信息" icon={<Person className="text-sm" />}>
            <InfoRow label="姓名" value={application.applicantName} />
            <InfoRow label="年龄" value={`${application.applicantAge}岁`} />
            <InfoRow label="职业" value={application.applicantJob} />
          </InfoCard>
          <InfoCard title="联系方式" icon={<LocationOn className="text-sm" />}>
            <InfoRow label="手机" value={application.applicantPhone} />
            <InfoRow label="微信" value="zw_beijing_95" />
            <InfoRow label="居住地" value={application.location} />
          </InfoCard>
          <InfoCard title="住房环境" icon={<Home className="text-sm" />}>
            <InfoRow label="住房类型" value={application.housingType} />
            <InfoRow label="住房所有权" value={application.housingOwnership} />
            <InfoRow label="是否有防护网" value={application.hasProtectionNet ? "已安装" : "未安装"} highlight={application.hasProtectionNet} />
          </InfoCard>
        </div>

        <div className="bg-white rounded-2xl border border-orange-500/5 shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-orange-500/5 border-b border-orange-500/10">
            <h3 className="text-lg font-bold">详细问卷回复</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {application.responses.map((resp, i) => (
              <div key={i} className="p-6">
                <p className="text-sm font-bold mb-2">{resp.question}</p>
                <p className="text-sm text-slate-600 leading-relaxed">{resp.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoCard({ title, icon, children }: { title: string, icon: React.ReactNode, children: React.ReactNode }) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-orange-500/5 shadow-sm">
      <p className="text-xs font-bold text-orange-500 mb-4 flex items-center gap-2">
        {icon} {title}
      </p>
      <div className="space-y-3">
        {children}
      </div>
    </div>
  );
}

function InfoRow({ label, value, highlight }: { label: string, value: string, highlight?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-500 text-sm">{label}</span>
      <span className={`text-sm font-medium ${highlight ? 'text-green-600 font-bold' : 'text-slate-900'}`}>{value}</span>
    </div>
  );
}

function PetDetailView({ pet, navigateTo }: { pet: Pet, navigateTo: (view: View, data?: any) => void }) {
  return (
    <div className="px-10 py-12">
      <button 
        onClick={() => navigateTo('home')}
        className="flex items-center gap-2 text-slate-500 hover:text-orange-500 font-bold mb-8 transition-colors"
      >
        <ChevronLeft /> 返回列表
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-6">
          <div className="aspect-square rounded-[2.5rem] overflow-hidden border-8 border-white shadow-2xl">
            <img src={pet.imageUrl} className="w-full h-full object-cover" alt={pet.name} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="aspect-square rounded-2xl overflow-hidden border-4 border-white shadow-md">
                <img src={`https://picsum.photos/seed/${pet.id}${i}/400/400`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col">
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <span className="bg-orange-500 text-white text-xs font-black px-3 py-1 rounded-lg uppercase">{pet.status}</span>
              <span className="text-slate-400 text-sm flex items-center gap-1"><Schedule className="text-sm" /> 发布于 {pet.publishDate}</span>
            </div>
            <h1 className="text-5xl font-black text-slate-900 mb-4">{pet.name}</h1>
            <div className="flex flex-wrap gap-3">
              <span className="bg-orange-500/10 text-orange-500 px-4 py-2 rounded-xl font-bold">{pet.breed}</span>
              <span className="bg-blue-50 text-blue-500 px-4 py-2 rounded-xl font-bold">{pet.gender} · {pet.age}</span>
              {pet.tags.map(tag => (
                <span key={tag} className="bg-green-50 text-green-500 px-4 py-2 rounded-xl font-bold">{tag}</span>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-orange-500/5 shadow-sm mb-8">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Pets className="text-orange-500" /> 宠物档案
            </h3>
            <div className="grid grid-cols-2 gap-y-6 gap-x-12">
              <InfoRow label="驱虫情况" value="已完成" />
              <InfoRow label="疫苗情况" value="三针已全" />
              <InfoRow label="绝育情况" value="已绝育" />
              <InfoRow label="性格特点" value="活泼开朗、亲人" />
              <InfoRow label="所在地区" value={`${pet.district} · ${pet.location}`} />
              <InfoRow label="领养要求" value="有固定住所、科学喂养" />
            </div>
          </div>

          <div className="flex gap-4 mt-auto">
            <button 
              onClick={() => navigateTo('application-form', pet)}
              className="flex-1 bg-orange-500 text-white py-5 rounded-2xl font-black text-xl shadow-xl shadow-orange-500/30 hover:bg-orange-600 transition-all transform hover:-translate-y-1"
            >
              申请领养
            </button>
            <button className="size-16 rounded-2xl border-2 border-slate-100 flex items-center justify-center text-slate-400 hover:text-orange-500 hover:border-orange-500/20 transition-all">
              <Favorite className="text-2xl" />
            </button>
            <button className="size-16 rounded-2xl border-2 border-slate-100 flex items-center justify-center text-slate-400 hover:text-orange-500 hover:border-orange-500/20 transition-all">
              <Share className="text-2xl" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdoptionProcessView({ onBack }: { onBack: () => void }) {
  const steps = [
    { title: '在线申请', desc: '填写详细的领养申请表，让我们了解您的家庭环境。', icon: <Task /> },
    { title: '初步审核', desc: '送养者会根据申请信息进行初步筛选。', icon: <Search /> },
    { title: '视频/线下见面试', desc: '通过沟通进一步确认双方意向。', icon: <Chat /> },
    { title: '实地家访', desc: '确认居住环境的安全性（如防护网安装）。', icon: <Home /> },
    { title: '签订协议', desc: '签署领养协议，明确双方责任。', icon: <Assignment /> },
    { title: '带它回家', desc: '开启您与新家人的幸福生活！', icon: <Pets /> },
  ];

  return (
    <div className="px-10 py-12 max-w-5xl mx-auto">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-slate-500 hover:text-orange-500 font-bold mb-12 transition-colors"
      >
        <ChevronLeft /> 返回首页
      </button>

      <div className="text-center mb-16">
        <h1 className="text-5xl font-black text-slate-900 mb-4">领养流程</h1>
        <p className="text-slate-500 text-lg">领养是一份长期的承诺，请仔细了解我们的流程</p>
      </div>

      <div className="relative">
        <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-orange-100 -translate-x-1/2 hidden md:block"></div>
        <div className="space-y-12">
          {steps.map((step, i) => (
            <div key={i} className={`flex flex-col md:flex-row items-center gap-8 ${i % 2 === 1 ? 'md:flex-row-reverse' : ''}`}>
              <div className="flex-1 text-center md:text-right">
                {i % 2 === 0 ? (
                  <>
                    <h3 className="text-2xl font-bold text-slate-900 mb-2">{step.title}</h3>
                    <p className="text-slate-500 leading-relaxed">{step.desc}</p>
                  </>
                ) : null}
                {i % 2 === 1 && (
                  <div className="md:text-left">
                    <h3 className="text-2xl font-bold text-slate-900 mb-2">{step.title}</h3>
                    <p className="text-slate-500 leading-relaxed">{step.desc}</p>
                  </div>
                )}
              </div>
              <div className="size-16 rounded-2xl bg-orange-500 text-white flex items-center justify-center text-2xl shadow-lg shadow-orange-500/30 z-10 shrink-0">
                {step.icon}
              </div>
              <div className="flex-1 text-center md:text-left">
                {i % 2 === 1 ? (
                  <>
                    {/* Placeholder for symmetry */}
                  </>
                ) : (
                  <div className="hidden md:block"></div>
                )}
                {i % 2 === 0 && (
                  <div className="md:hidden">
                    <h3 className="text-2xl font-bold text-slate-900 mb-2">{step.title}</h3>
                    <p className="text-slate-500 leading-relaxed">{step.desc}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-20 bg-orange-500 rounded-[2.5rem] p-12 text-center text-white">
        <h2 className="text-3xl font-black mb-6">准备好迎接新成员了吗？</h2>
        <button 
          onClick={onBack}
          className="bg-white text-orange-500 px-10 py-4 rounded-2xl font-black text-lg shadow-xl hover:bg-orange-50 transition-all"
        >
          立即开始寻找
        </button>
      </div>
    </div>
  );
}

function UserProfileView({ navigateTo, role }: { navigateTo: (view: View) => void, role: Role }) {
  const [isEditing, setIsEditing] = useState(false);
  const [userName, setUserName] = useState('张小明');
  const [userLocation, setUserLocation] = useState('北京 · 朝阳区');
  const [phone, setPhone] = useState('138 8888 5678');
  const [email, setEmail] = useState('xiaoming@example.com');
  const [job, setJob] = useState('互联网从业者');
  const [living, setLiving] = useState('自有住房 (朝阳区)');
  const [userTags, setUserTags] = useState(['中型犬', '性格温顺', '接受家访', '有养宠经验']);

  return (
    <div className="p-0 max-w-5xl mx-auto bg-white min-h-screen shadow-2xl">
      <div className="relative">
        {/* Large Orange Header */}
        <div className="h-64 bg-orange-500 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-transparent"></div>
          <div className="absolute -bottom-20 left-12 z-10">
            <div className="size-40 rounded-[2.5rem] bg-white p-1.5 shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-500">
              <div className="w-full h-full rounded-[2rem] bg-cover bg-center" style={{ backgroundImage: 'url(https://picsum.photos/seed/user/400/400)' }}></div>
            </div>
          </div>
        </div>

        <div className="pt-24 px-12 pb-12">
          <div className="flex justify-between items-start mb-12">
            <div className="flex-grow max-w-2xl">
              {isEditing ? (
                <div className="space-y-4">
                  <input 
                    value={userName} 
                    onChange={(e) => setUserName(e.target.value)}
                    className="text-5xl font-black border-b-4 border-orange-500 focus:outline-none w-full bg-transparent pb-2"
                    placeholder="姓名"
                  />
                  <input 
                    value={userLocation} 
                    onChange={(e) => setUserLocation(e.target.value)}
                    className="text-slate-400 text-xl block w-full border-b-2 border-slate-100 focus:outline-none bg-transparent pb-1"
                    placeholder="所在地"
                  />
                </div>
              ) : (
                <>
                  <h1 className="text-5xl font-black text-slate-900 mb-2 tracking-tight underline decoration-orange-500 decoration-4 underline-offset-8">{userName}</h1>
                  <p className="text-slate-400 text-xl flex items-center gap-2 mt-4 font-medium">
                    <LocationOn className="text-lg" /> {userLocation}
                  </p>
                </>
              )}
            </div>
            <button 
              onClick={() => setIsEditing(!isEditing)}
              className="bg-orange-500 text-white px-10 py-4 rounded-2xl font-black text-xl hover:bg-orange-600 transition-all shadow-2xl shadow-orange-500/40 transform hover:-translate-y-1 active:scale-95"
            >
              {isEditing ? '保存资料' : '编辑个人资料'}
            </button>
          </div>
          
          <div className="grid grid-cols-3 gap-8 mb-16">
            <div 
              onClick={() => navigateTo('home')}
              className="bg-orange-50/50 p-8 rounded-[2rem] border-2 border-orange-100/50 cursor-pointer hover:bg-orange-100 transition-all group"
            >
              <p className="text-orange-500 font-black text-5xl mb-2 group-hover:scale-110 transition-transform origin-left">12</p>
              <p className="text-slate-500 font-bold text-lg">关注宠物</p>
            </div>
            <div 
              onClick={() => navigateTo(role === 'provider' ? 'application-management' : 'home')}
              className="bg-blue-50/50 p-8 rounded-[2rem] border-2 border-blue-100/50 cursor-pointer hover:bg-blue-100 transition-all group"
            >
              <p className="text-blue-500 font-black text-5xl mb-2 group-hover:scale-110 transition-transform origin-left">3</p>
              <p className="text-slate-500 font-bold text-lg">领养申请</p>
            </div>
            <div 
              onClick={() => navigateTo(role === 'provider' ? 'pet-management' : 'home')}
              className="bg-green-50/50 p-8 rounded-[2rem] border-2 border-green-100/50 cursor-pointer hover:bg-green-100 transition-all group"
            >
              <p className="text-green-500 font-black text-5xl mb-2 group-hover:scale-110 transition-transform origin-left">1</p>
              <p className="text-slate-500 font-bold text-lg">成功领养</p>
            </div>
          </div>

          <div className="space-y-12">
            <section className="bg-slate-50/30 p-10 rounded-[2.5rem] border border-slate-100">
              <h3 className="text-2xl font-black mb-8 flex items-center gap-3 text-slate-800">
                <div className="size-10 rounded-xl bg-orange-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/20">
                  <VerifiedUser />
                </div>
                基本信息
              </h3>
              <div className="grid grid-cols-2 gap-x-16 gap-y-10">
                <div className="flex flex-col gap-2 border-b-2 border-slate-100 pb-4">
                  <span className="text-slate-400 text-sm uppercase font-black tracking-widest">手机号码</span>
                  {isEditing ? (
                    <input value={phone} onChange={e => setPhone(e.target.value)} className="text-xl font-bold text-slate-800 border-none p-0 focus:ring-0 bg-transparent" />
                  ) : (
                    <span className="text-xl font-bold text-slate-800">{phone}</span>
                  )}
                </div>
                <div className="flex flex-col gap-2 border-b-2 border-slate-100 pb-4">
                  <span className="text-slate-400 text-sm uppercase font-black tracking-widest">电子邮箱</span>
                  {isEditing ? (
                    <input value={email} onChange={e => setEmail(e.target.value)} className="text-xl font-bold text-slate-800 border-none p-0 focus:ring-0 bg-transparent" />
                  ) : (
                    <span className="text-xl font-bold text-slate-800">{email}</span>
                  )}
                </div>
                <div className="flex flex-col gap-2 border-b-2 border-slate-100 pb-4">
                  <span className="text-slate-400 text-sm uppercase font-black tracking-widest">职业状态</span>
                  {isEditing ? (
                    <select 
                      value={job} 
                      onChange={e => setJob(e.target.value)} 
                      className="text-xl font-bold text-slate-800 border-none p-0 focus:ring-0 bg-transparent"
                    >
                      <option value="互联网从业者">互联网从业者</option>
                      <option value="学生">学生</option>
                      <option value="自由职业">自由职业</option>
                      <option value="医疗卫生">医疗卫生</option>
                      <option value="教育科研">教育科研</option>
                      <option value="其他">其他</option>
                    </select>
                  ) : (
                    <span className="text-xl font-bold text-slate-800">{job}</span>
                  )}
                </div>
                <div className="flex flex-col gap-2 border-b-2 border-slate-100 pb-4">
                  <span className="text-slate-400 text-sm uppercase font-black tracking-widest">居住情况</span>
                  {isEditing ? (
                    <select 
                      value={living} 
                      onChange={e => setLiving(e.target.value)} 
                      className="text-xl font-bold text-slate-800 border-none p-0 focus:ring-0 bg-transparent"
                    >
                      <option value="自有住房 (朝阳区)">自有住房 (朝阳区)</option>
                      <option value="自有住房 (海淀区)">自有住房 (海淀区)</option>
                      <option value="租房 (整租)">租房 (整租)</option>
                      <option value="租房 (合租)">租房 (合租)</option>
                    </select>
                  ) : (
                    <span className="text-xl font-bold text-slate-800">{living}</span>
                  )}
                </div>
              </div>
            </section>

            <section className="px-4">
              <h3 className="text-2xl font-black mb-6 flex items-center gap-3 text-slate-800">
                <div className="size-10 rounded-xl bg-orange-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/20">
                  <Favorite />
                </div>
                我的领养意向
              </h3>
              <div className="flex flex-wrap gap-4">
                {isEditing ? (
                  ['中型犬', '小型犬', '大型犬', '性格温顺', '活泼好动', '接受家访', '有养宠经验', '新手友好'].map(tag => (
                    <button
                      key={tag}
                      onClick={() => {
                        const newTags = userTags.includes(tag) 
                          ? userTags.filter(t => t !== tag)
                          : [...userTags, tag];
                        setUserTags(newTags);
                      }}
                      className={`px-6 py-3 border-2 rounded-2xl text-base font-bold transition-all ${
                        userTags.includes(tag)
                          ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-500/20'
                          : 'bg-white border-slate-100 text-slate-500 hover:border-orange-200'
                      }`}
                    >
                      {tag}
                    </button>
                  ))
                ) : (
                  userTags.map(tag => (
                    <span key={tag} className="px-6 py-3 bg-white border-2 border-slate-100 rounded-2xl text-base font-bold text-slate-600 hover:border-orange-500 hover:text-orange-500 transition-all cursor-default">
                      {tag}
                    </span>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdopterApplicationsView({ applications, navigateTo }: { applications: Application[], navigateTo: (view: View, data?: any) => void }) {
  return (
    <div className="p-10 flex flex-col min-h-[calc(100vh-80px)]">
      <div className="mb-8">
        <h2 className="text-3xl font-black tracking-tight">我的领养申请</h2>
        <p className="text-slate-500 mt-2">查看您提交的所有宠物领养申请进度</p>
      </div>

      {applications.length > 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-8 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">宠物名称</th>
                  <th className="px-8 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">申请时间</th>
                  <th className="px-8 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">状态与操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map(app => (
                  <tr key={app.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="size-12 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500 font-bold text-lg">{app.petName[0]}</div>
                        <span className="font-bold text-slate-900">{app.petName}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-sm text-slate-500">{app.applyTime}</td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-4">
                        <span className={`text-xs font-bold px-3 py-1 rounded-lg ${
                          app.status === ApplicationStatus.PENDING ? 'bg-amber-100 text-amber-700' :
                          app.status === ApplicationStatus.APPROVED ? 'bg-green-100 text-green-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {app.status}
                        </span>
                        <button 
                          onClick={() => navigateTo('chat')}
                          className="text-orange-500 font-bold text-sm hover:underline whitespace-nowrap"
                        >
                          联系送养者
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="flex-grow flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
          <div className="size-20 rounded-full bg-slate-50 flex items-center justify-center mb-4">
            <Assignment className="text-slate-200 text-4xl" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">暂无申请记录</h3>
          <p className="text-slate-500 mt-2 mb-8">您还没有提交过领养申请，快去看看心仪的宠物吧</p>
          <button 
            onClick={() => navigateTo('home')}
            className="bg-orange-500 text-white px-8 py-3 rounded-xl font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20"
          >
            去发现宠物
          </button>
        </div>
      )}
    </div>
  );
}

function ChatView({ navigateTo }: { navigateTo: (view: View) => void }) {
  const [selectedChatId, setSelectedChatId] = useState<string>(MOCK_CHATS[0].id);
  const [chats, setChats] = useState<ChatSession[]>(MOCK_CHATS);
  const selectedChat = chats.find(c => c.id === selectedChatId) || chats[0];
  const [newMessage, setNewMessage] = useState('');

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const newMsg: Message = {
      id: `MSG-${Date.now()}`,
      senderId: 'me',
      content: newMessage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMe: true
    };

    setChats(prev => prev.map(chat => {
      if (chat.id === selectedChatId) {
        return {
          ...chat,
          messages: [...chat.messages, newMsg],
          lastMessage: newMessage,
          lastTime: '刚刚'
        };
      }
      return chat;
    }));

    setNewMessage('');
  };

  return (
    <div className="flex h-[calc(100vh-80px)] bg-white">
      {/* Chat List */}
      <aside className="w-80 border-r border-slate-100 flex flex-col">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-2xl font-black">消息中心</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {chats.map(chat => (
            <div 
              key={chat.id}
              onClick={() => setSelectedChatId(chat.id)}
              className={`p-4 flex items-center gap-4 cursor-pointer transition-colors ${selectedChatId === chat.id ? 'bg-orange-50 border-r-4 border-orange-500' : 'hover:bg-slate-50'}`}
            >
              <img src={chat.otherPartyAvatar} className="size-12 rounded-full bg-slate-100" />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-1">
                  <h4 className="font-bold text-sm truncate">{chat.otherPartyName}</h4>
                  <span className="text-[10px] text-slate-400">{chat.lastTime}</span>
                </div>
                <p className="text-xs text-slate-500 truncate">{chat.lastMessage}</p>
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Chat Window */}
      <section className="flex-1 flex flex-col bg-stone-50">
        {/* Chat Header */}
        <div className="px-8 py-4 bg-white border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={selectedChat.otherPartyAvatar} className="size-10 rounded-full" />
            <h3 className="font-bold">{selectedChat.otherPartyName}</h3>
          </div>
          <button className="text-slate-400 hover:text-slate-600"><Settings /></button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6 flex flex-col">
          {selectedChat.messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[70%] p-4 rounded-2xl text-sm ${msg.isMe ? 'bg-orange-500 text-white rounded-tr-none shadow-lg shadow-orange-500/20' : 'bg-white text-slate-700 rounded-tl-none shadow-sm'}`}>
                <p>{msg.content}</p>
                <p className={`text-[10px] mt-2 ${msg.isMe ? 'text-orange-100' : 'text-slate-400'}`}>{msg.timestamp}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="p-6 bg-white border-t border-slate-100">
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex gap-4"
          >
            <input 
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              className="flex-1 bg-slate-100 border-none rounded-xl px-6 py-3 focus:ring-2 focus:ring-orange-500/50" 
              placeholder="输入消息..." 
            />
            <button 
              type="submit"
              className="bg-orange-500 text-white px-8 py-3 rounded-xl font-bold hover:bg-orange-600 transition-all"
            >
              发送
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

function ApplicationFormView({ pet, onCancel, onSubmit }: { pet: Pet, onCancel: () => void, onSubmit: (app: Application) => void }) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      const newApplication: Application = {
        id: `APP-${Date.now()}`,
        petId: pet.id,
        petName: pet.name,
        applicantName: '张小明',
        applicantAge: 28,
        applicantEmail: 'xiaoming@example.com',
        applicantPhone: '138 8888 5678',
        applicantJob: '互联网从业者',
        applyTime: new Date().toISOString().split('T')[0] + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: ApplicationStatus.PENDING,
        location: '北京 · 朝阳区',
        housingType: '普通住宅 (85m²)',
        housingOwnership: '自有住房',
        hasProtectionNet: true,
        responses: [
          { question: '为什么想领养这只宠物？', answer: '我一直很喜欢这种品种，而且我的生活环境非常适合它。' },
          { question: '是否有养宠经验？', answer: '以前养过一只猫，有5年经验。' }
        ]
      };
      
      onSubmit(newApplication);
      setIsSubmitting(false);
      alert('申请已提交！您可以在“我的申请”中查看进度。');
    }, 1000);
  };

  return (
    <div className="bg-stone-50 min-h-screen pb-20">
      <main className="max-w-[960px] mx-auto w-full py-8 px-6">
        {/* Pet Summary Card */}
        <div className="mb-8">
          <div className="flex items-stretch justify-between gap-6 rounded-3xl bg-white p-8 shadow-sm border border-orange-500/5">
            <div className="flex flex-[2_2_0px] flex-col justify-between py-2">
              <div className="flex flex-col gap-3">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-orange-500/10 text-orange-500 w-fit">
                  您正在申请领养
                </span>
                <h1 className="text-4xl font-black tracking-tight text-slate-900">{pet.name}</h1>
                <div className="flex items-center gap-6 mt-1 text-slate-500">
                  <span className="flex items-center gap-1.5 font-medium"><Pets className="text-lg text-orange-400" /> {pet.breed}</span>
                  <span className="flex items-center gap-1.5 font-medium"><Schedule className="text-lg text-orange-400" /> {pet.age}</span>
                  <span className="flex items-center gap-1.5 font-medium"><Favorite className="text-lg text-orange-400" /> {pet.gender}</span>
                </div>
              </div>
              <button className="flex items-center justify-center rounded-xl h-12 px-8 bg-orange-500/10 text-orange-500 text-sm font-bold hover:bg-orange-500/20 transition-all w-fit mt-6">
                查看详细档案
              </button>
            </div>
            <div 
              className="w-56 h-56 bg-center bg-no-repeat bg-cover rounded-2xl shadow-inner border-8 border-white" 
              style={{ backgroundImage: `url(${pet.imageUrl})` }}
            ></div>
          </div>
        </div>

        {/* Form Header */}
        <div className="mb-12 border-l-8 border-orange-500 pl-8 py-2">
          <h2 className="text-3xl font-black text-slate-900 mb-3">领养申请表</h2>
          <p className="text-slate-500 text-lg">为了给 {pet.name} 寻找最合适的家，请如实填写以下信息。领养不是终点，而是幸福生活的起点。</p>
        </div>

        {/* Application Form */}
        <form onSubmit={handleSubmit} className="space-y-12 bg-white p-10 rounded-[2.5rem] shadow-sm border border-orange-500/5">
          {/* Q1 */}
          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="flex items-center justify-center w-10 h-10 rounded-2xl bg-orange-500 text-white font-black text-lg shadow-lg shadow-orange-500/30">1</span>
              <h3 className="text-xl font-bold text-slate-900">您的居住情况</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-14">
              {['自有住房', '租房', '与家人同住', '其他'].map(option => (
                <label key={option} className="flex items-center gap-4 rounded-2xl border border-slate-100 p-5 cursor-pointer hover:border-orange-500/50 hover:bg-orange-50/30 transition-all bg-stone-50/50">
                  <input className="size-5 text-orange-500 focus:ring-orange-500 border-slate-300 rounded-full" name="living" type="radio" required />
                  <span className="font-bold text-slate-700">{option}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Q2 */}
          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="flex items-center justify-center w-10 h-10 rounded-2xl bg-orange-500 text-white font-black text-lg shadow-lg shadow-orange-500/30">2</span>
              <h3 className="text-xl font-bold text-slate-900">您的居住地是否允许养宠？</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pl-14">
              {['允许', '不确定', '不允许'].map(option => (
                <label key={option} className="flex items-center gap-4 rounded-2xl border border-slate-100 p-5 cursor-pointer hover:border-orange-500/50 hover:bg-orange-50/30 transition-all bg-stone-50/50">
                  <input className="size-5 text-orange-500 focus:ring-orange-500 border-slate-300 rounded-full" name="policy" type="radio" required />
                  <span className="font-bold text-slate-700">{option}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Q3 */}
          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="flex items-center justify-center w-10 h-10 rounded-2xl bg-orange-500 text-white font-black text-lg shadow-lg shadow-orange-500/30">3</span>
              <h3 className="text-xl font-bold text-slate-900">您的工作作息情况</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pl-14">
              {['朝九晚五', '轮班制', '自由职业 / 居家办公', '学生', '其他'].map((option, i) => (
                <label key={option} className={`flex items-center gap-4 rounded-2xl border border-slate-100 p-5 cursor-pointer hover:border-orange-500/50 hover:bg-orange-50/30 transition-all bg-stone-50/50 ${i === 4 ? 'md:col-span-2' : ''}`}>
                  <input className="size-5 text-orange-500 focus:ring-orange-500 border-slate-300 rounded-full" name="work" type="radio" required />
                  <span className="font-bold text-slate-700">{option}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Q4 */}
          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="flex items-center justify-center w-10 h-10 rounded-2xl bg-orange-500 text-white font-black text-lg shadow-lg shadow-orange-500/30">4</span>
              <h3 className="text-xl font-bold text-slate-900">每日可陪伴宠物时长</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pl-14">
              {['< 1小时', '1-3 小时', '3-6 小时', '> 6 小时'].map(option => (
                <label key={option} className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-100 p-6 cursor-pointer hover:border-orange-500/50 hover:bg-orange-50/30 transition-all bg-stone-50/50 text-center">
                  <input className="size-5 text-orange-500 focus:ring-orange-500 border-slate-300 rounded-full" name="time" type="radio" required />
                  <span className="font-bold text-slate-700">{option}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Q5 */}
          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="flex items-center justify-center w-10 h-10 rounded-2xl bg-orange-500 text-white font-black text-lg shadow-lg shadow-orange-500/30">5</span>
              <h3 className="text-xl font-bold text-slate-900">养宠经验</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pl-14">
              {['无经验', '养过猫', '养过狗', '猫狗都养过', '其他'].map((option, i) => (
                <label key={option} className={`flex items-center gap-4 rounded-2xl border border-slate-100 p-5 cursor-pointer hover:border-orange-500/50 hover:bg-orange-50/30 transition-all bg-stone-50/50 ${i === 4 ? 'md:col-span-2' : ''}`}>
                  <input className="size-5 text-orange-500 focus:ring-orange-500 border-slate-300 rounded-full" name="exp" type="radio" required />
                  <span className="font-bold text-slate-700">{option}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Q6 */}
          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="flex items-center justify-center w-10 h-10 rounded-2xl bg-orange-500 text-white font-black text-lg shadow-lg shadow-orange-500/30">6</span>
              <h3 className="text-xl font-bold text-slate-900">是否已有宠物？</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pl-14">
              {['没有', '有猫', '有狗', '有其他宠物'].map(option => (
                <label key={option} className="flex items-center gap-4 rounded-2xl border border-slate-100 p-5 cursor-pointer hover:border-orange-500/50 hover:bg-orange-50/30 transition-all bg-stone-50/50">
                  <input className="size-5 text-orange-500 focus:ring-orange-500 border-slate-300 rounded-full" name="current" type="radio" required />
                  <span className="font-bold text-slate-700">{option}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Q7 */}
          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="flex items-center justify-center w-10 h-10 rounded-2xl bg-orange-500 text-white font-black text-lg shadow-lg shadow-orange-500/30">7</span>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-slate-900">是否接受家访？</h3>
                <span title="家访是为了确认居住环境的安全性">
                  <Report className="text-slate-300 text-lg cursor-help" />
                </span>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pl-14">
              {['愿意接受', '不接受', '视具体情况而定'].map(option => (
                <label key={option} className="flex items-center gap-4 rounded-2xl border border-slate-100 p-5 cursor-pointer hover:border-orange-500/50 hover:bg-orange-50/30 transition-all bg-stone-50/50">
                  <input className="size-5 text-orange-500 focus:ring-orange-500 border-slate-300 rounded-full" name="visit" type="radio" required />
                  <span className="font-bold text-slate-700">{option}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Action Footer */}
          <div className="flex items-center justify-between pt-12 border-t border-slate-100">
            <div className="flex items-start gap-4 max-w-md">
              <input className="mt-1.5 size-5 rounded border-slate-300 text-orange-500 focus:ring-orange-500" id="terms" type="checkbox" required />
              <label className="text-sm text-slate-500 leading-relaxed" htmlFor="terms">
                我已阅读并同意 <a className="text-orange-500 font-bold hover:underline" href="#">《领养协议与责任告知书》</a>，本人承诺上述填写信息真实有效，并愿意承担由此产生的相应责任。
              </label>
            </div>
            <div className="flex gap-4">
              <button 
                onClick={onCancel}
                className="px-8 py-4 rounded-2xl border-2 border-slate-200 text-slate-600 font-black hover:bg-slate-50 transition-all" 
                type="button"
                disabled={isSubmitting}
              >
                取消
              </button>
              <button 
                disabled={isSubmitting}
                className="px-12 py-4 rounded-2xl bg-orange-500 text-white font-black shadow-xl shadow-orange-500/30 hover:bg-orange-600 transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed" 
                type="submit"
              >
                {isSubmitting ? '提交中...' : '提交申请'}
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}

function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 py-16 px-10">
      <div className="grid grid-cols-4 gap-12 max-w-[1200px] mx-auto">
        <div className="col-span-1 flex flex-col gap-6">
          <div className="flex items-center gap-3 text-white">
            <div className="size-6 text-orange-500">
              <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path d="M42.4379 44C42.4379 44 36.0744 33.9038 41.1692 24C46.8624 12.9336 42.2078 4 42.2078 4L7.01134 4C7.01134 4 11.6577 12.932 5.96912 23.9969C0.876273 33.9029 7.27094 44 7.27094 44L42.4379 44Z" fill="currentColor"></path>
              </svg>
            </div>
            <h2 className="text-xl font-bold">宠友</h2>
          </div>
          <p className="text-sm leading-relaxed">
            致力为每一只流浪宠物寻找最适合的家。北京最领先的非营利性宠物领养平台。
          </p>
          <div className="flex gap-4">
            <div className="size-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-orange-500 transition-colors cursor-pointer text-white">
              <Share className="text-lg" />
            </div>
            <div className="size-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-orange-500 transition-colors cursor-pointer text-white">
              <AlternateEmail className="text-lg" />
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-6">
          <h4 className="text-white font-bold">领养指南</h4>
          <nav className="flex flex-col gap-3 text-sm">
            <a className="hover:text-orange-500 transition-colors" href="#">领养流程</a>
            <a className="hover:text-orange-500 transition-colors" href="#">回访制度</a>
            <a className="hover:text-orange-500 transition-colors" href="#">黑名单公示</a>
            <a className="hover:text-orange-500 transition-colors" href="#">领养FAQ</a>
          </nav>
        </div>
        <div className="flex flex-col gap-6">
          <h4 className="text-white font-bold">关于我们</h4>
          <nav className="flex flex-col gap-3 text-sm">
            <a className="hover:text-orange-500 transition-colors" href="#">平台愿景</a>
            <a className="hover:text-orange-500 transition-colors" href="#">联系方式</a>
            <a className="hover:text-orange-500 transition-colors" href="#">加入志愿者</a>
            <a className="hover:text-orange-500 transition-colors" href="#">捐赠明细</a>
          </nav>
        </div>
        <div className="flex flex-col gap-6">
          <h4 className="text-white font-bold">关注微信公众号</h4>
          <div className="bg-white p-2 rounded-lg w-fit">
            <div className="size-24 bg-slate-200 flex items-center justify-center text-slate-400">
              <QrCode2 className="text-4xl" />
            </div>
          </div>
          <p className="text-[10px] italic">扫描二维码，获取最新领养动态</p>
        </div>
      </div>
      <div className="mt-16 pt-8 border-t border-slate-800 text-center text-xs">
        © 2024 宠友 Pet Adoption Beijing Platform. 京ICP备XXXXXXXX号-1
      </div>
    </footer>
  );
}

function LoginView({ onLogin }: { onLogin: (user: User) => void }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !name) return alert('请输入邮箱和昵称');
    
    setIsSubmitting(true);
    try {
      const user = await registerUser(email, name);
      onLogin(user);
    } catch (err: any) {
      console.error(err);
      alert(`登录/注册失败: ${err.message || '请重试'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
      <div className="bg-white p-10 rounded-3xl shadow-xl max-w-md w-full border border-slate-100">
        <div className="flex flex-col items-center mb-8">
          <div className="size-16 bg-orange-500 rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg shadow-orange-500/20">
            <Pets className="text-3xl" />
          </div>
          <h1 className="text-3xl font-black text-slate-800">欢迎来到宠友</h1>
          <p className="text-slate-500 mt-2 font-medium">请登录或注册以继续访问</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-black text-slate-700 uppercase tracking-wider block">您的邮箱</label>
            <input 
              type="email" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-orange-500 focus:outline-none transition-all font-bold"
              placeholder="example@email.com"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-black text-slate-700 uppercase tracking-wider block">您的昵称</label>
            <input 
              type="text" 
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-orange-500 focus:outline-none transition-all font-bold"
              placeholder="例如：张阿姨"
              required
            />
          </div>

          <button 
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-orange-500 text-white py-4 rounded-xl font-black text-lg shadow-xl shadow-orange-500/20 hover:bg-orange-600 transition-all transform active:scale-95 disabled:opacity-50"
          >
            {isSubmitting ? '正在进入...' : '登录 / 快速注册'}
          </button>
        </form>
      </div>
    </div>
  );
}

