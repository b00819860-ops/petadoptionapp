// Frontend API calls to Backend
import { Pet, Application } from './types';

import { createClient } from '@supabase/supabase-js';

// 初始化 Supabase 客户端 (使用 Vite 的环境变量语法)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('缺少 Supabase 环境变量 (VITE_SUPABASE_URL 或 VITE_SUPABASE_ANON_KEY)。请在前端根目录的 .env 文件中配置它们。');
}

export const supabase = createClient(supabaseUrl || '', supabaseKey || '');

// 获取所有宠物
export async function fetchPets(): Promise<Pet[]> {
  const { data, error } = await supabase.from('pets').select('*').order('created_at', { ascending: false });
  if (error) {
    console.error('获取宠物失败', error);
    throw new Error(error.message);
  }
  
  return data.map(pet => ({
    id: pet.id,
    name: pet.name,
    species: pet.species,
    breed: pet.breed,
    gender: pet.gender,
    age: pet.age,
    status: pet.status,
    location: pet.location,
    district: pet.district,
    imageUrl: pet.image_url,
    publishDate: pet.publish_date,
    tags: pet.tags,
    description: pet.description
  }));
}

// 发布宠物
export async function createPet(pet: Partial<Pet>): Promise<Pet> {
  const newPetId = `PET-${new Date().toISOString().replace(/[-:T]/g, '').slice(0, 8)}-${Math.floor(Math.random() * 1000)}`;
  const insertData = {
    id: newPetId,
    name: pet.name,
    species: pet.species,
    breed: pet.breed,
    gender: pet.gender,
    age: pet.age,
    status: pet.status || '求领养',
    location: pet.location,
    district: pet.district,
    image_url: pet.imageUrl,
    publish_date: new Date().toISOString().split('T')[0],
    tags: pet.tags || [],
    description: pet.description || ''
  };

  const { data, error } = await supabase.from('pets').insert([insertData]).select().single();
  if (error) throw new Error(error.message || '发布失败');
  
  return {
    ...pet,
    id: data.id,
    publishDate: data.publish_date,
    imageUrl: data.image_url
  } as Pet;
}

// 更改宠物状态
export async function updatePetStatus(id: string, status: string): Promise<Pet> {
  const { data, error } = await supabase.from('pets').update({ status }).eq('id', id).select().single();
  if (error) throw new Error(error.message || '更新状态失败');
  return data as unknown as Pet;
}

// 删除/隐藏宠物
export async function hidePet(id: string): Promise<boolean> {
  const { error } = await supabase.from('pets').delete().eq('id', id);
  if (error) throw new Error(error.message || '隐藏失败');
  return true;
}

// 获取所有申请
export async function fetchApplications(): Promise<Application[]> {
  const { data, error } = await supabase.from('applications').select('*').order('created_at', { ascending: false });
  if (error) throw new Error(error.message || '获取申请失败');
  
  return data.map(app => ({
    id: app.id,
    petId: app.pet_id,
    petName: app.pet_name,
    applicantName: app.applicant_name,
    applicantEmail: app.applicant_email,
    applicantPhone: app.applicant_phone,
    applicantJob: app.applicant_job,
    applicantAge: app.applicant_age,
    housingType: app.housing_type,
    housingOwnership: app.housing_ownership,
    hasProtectionNet: app.has_protection_net,
    status: app.status,
    applyTime: app.apply_time,
    location: app.location,
    responses: app.responses
  })) as Application[];
}

// 提交申请
export async function createApplication(application: Partial<Application>): Promise<Application> {
  const newAppId = `APP-${new Date().toISOString().replace(/[-:T]/g, '').slice(0, 8)}-${Math.floor(Math.random() * 1000)}`;
  const insertData = {
    id: newAppId,
    pet_id: application.petId,
    pet_name: application.petName,
    applicant_name: application.applicantName,
    applicant_email: application.applicantEmail,
    applicant_phone: application.applicantPhone,
    applicant_job: application.applicantJob,
    applicant_age: application.applicantAge,
    housing_type: application.housingType,
    housing_ownership: application.housingOwnership,
    has_protection_net: application.hasProtectionNet,
    status: '待审核',
    apply_time: new Date().toLocaleString(),
    location: application.location,
    responses: application.responses || []
  };

  const { data, error } = await supabase.from('applications').insert([insertData]).select().single();
  if (error) throw new Error(error.message || '提交申请失败');
  
  return {
    ...application,
    id: data.id,
    status: data.status,
    applyTime: data.apply_time
  } as Application;
}

// 更新申请状态
export async function updateApplicationStatus(id: string, status: string): Promise<Application> {
  const { data, error } = await supabase.from('applications').update({ status }).eq('id', id).select().single();
  if (error) throw new Error(error.message || '更新申请状态失败');
  return data as unknown as Application;
}

export interface User {
  email: string;
  name: string;
}

export async function registerUser(email: string, name: string): Promise<User> {
  const { data: existingUser } = await supabase.from('users').select('*').eq('email', email).single();
  if (existingUser) return existingUser as User;

  const { data, error } = await supabase.from('users').insert([{ email, name }]).select().single();
  if (error) throw new Error(error.message || '登录/注册失败');
  return data as User;
}

export async function fetchFavorites(email: string): Promise<string[]> {
  const { data, error } = await supabase.from('favorites').select('pet_id').eq('user_email', email);
  if (error) throw new Error(error.message || '获取收藏失败');
  return data.map(d => d.pet_id);
}

export async function toggleFavoriteApi(email: string, petId: string, isFavorite: boolean): Promise<void> {
  if (isFavorite) {
    const { error } = await supabase.from('favorites').delete().eq('user_email', email).eq('pet_id', petId);
    if (error) throw new Error(error.message || '取消收藏失败');
  } else {
    const favId = `FAV-${Date.now()}`;
    const { error } = await supabase.from('favorites').insert([{ id: favId, user_email: email, pet_id: petId }]);
    if (error && error.code !== '23505') throw new Error(error.message || '添加收藏失败');
  }
}
