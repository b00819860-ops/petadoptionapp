// Frontend API calls to Backend
import { Pet, Application } from './types';

// 获取所有宠物
export async function fetchPets(): Promise<Pet[]> {
  const response = await fetch('/api/pets');
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error('获取宠物失败', errorData);
    throw new Error('网络请求失败');
  }
  return response.json();
}

// 发布宠物
export async function createPet(pet: Partial<Pet>): Promise<Pet> {
  const response = await fetch('/api/pets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(pet),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || '发布失败');
  }
  return response.json();
}

// 更改宠物状态
export async function updatePetStatus(id: string, status: string): Promise<Pet> {
  const response = await fetch(`/api/pets/${id}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) throw new Error('更新状态失败');
  const result = await response.json();
  return result.pet;
}

// 删除/隐藏宠物
export async function hidePet(id: string): Promise<boolean> {
  const response = await fetch(`/api/pets/${id}`, {
    method: 'DELETE',
  });
  return response.ok;
}

// 获取所有申请
export async function fetchApplications(): Promise<Application[]> {
  const response = await fetch('/api/applications');
  if (!response.ok) throw new Error('获取申请失败');
  return response.json();
}

// 提交申请
export async function createApplication(application: Partial<Application>): Promise<Application> {
  const response = await fetch('/api/applications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(application),
  });
  if (!response.ok) throw new Error('提交申请失败');
  return response.json();
}

// 更新申请状态
export async function updateApplicationStatus(id: string, status: string): Promise<Application> {
  const response = await fetch(`/api/applications/${id}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) throw new Error('更新申请状态失败');
  const result = await response.json();
  return result.application;
}

export interface User {
  email: string;
  name: string;
}

export async function registerUser(email: string, name: string): Promise<User> {
  const response = await fetch('/api/users/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name }),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || '登录/注册失败');
  }
  const result = await response.json();
  return result.user;
}

export async function fetchFavorites(email: string): Promise<string[]> {
  const response = await fetch(`/api/favorites/${email}`);
  if (!response.ok) throw new Error('获取收藏失败');
  return response.json();
}

export async function toggleFavoriteApi(email: string, petId: string, isFavorite: boolean): Promise<void> {
  if (isFavorite) {
    const response = await fetch(`/api/favorites/${email}/${petId}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('取消收藏失败');
  } else {
    const response = await fetch('/api/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, petId }),
    });
    if (!response.ok) throw new Error('添加收藏失败');
  }
}
