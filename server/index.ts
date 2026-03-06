import express from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// 加载环境变量
dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// 初始化 Supabase 客户端
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn('警告: 未找到 SUPABASE_URL 或 SUPABASE_KEY 环境变量，后端可能无法连接数据库。请在根目录创建 .env 文件配置它们。');
}

const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

app.use(cors());
app.use(express.json());

// API 路由: 宠物
// 获取所有宠物
app.get('/api/pets', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase 未配置' });
  const { data, error } = await supabase.from('pets').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  
  // 转换成前端期望的 camelCase 格式
  const formattedData = data.map(pet => ({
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
  res.json(formattedData);
});

// 发布新宠物
app.post('/api/pets', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase 未配置' });
  const pet = req.body;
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
  if (error) return res.status(500).json({ error: error.message });
  
  res.status(201).json({
    ...pet,
    id: data.id,
    publishDate: data.publish_date,
    imageUrl: data.image_url
  });
});

// 更新宠物状态
app.put('/api/pets/:id/status', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase 未配置' });
  const { id } = req.params;
  const { status } = req.body;
  
  const { data, error } = await supabase.from('pets').update({ status }).eq('id', id).select().single();
  if (error) return res.status(500).json({ error: error.message });
  
  res.json({ message: '状态更新成功', pet: data });
});

// 删除/隐藏宠物
app.delete('/api/pets/:id', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase 未配置' });
  const { id } = req.params;
  
  const { error } = await supabase.from('pets').delete().eq('id', id);
  if (error) return res.status(500).json({ error: error.message });
  
  res.json({ message: '宠物隐藏/删除成功' });
});


// API 路由: 领养申请
// 获取所有申请
app.get('/api/applications', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase 未配置' });
  const { data, error } = await supabase.from('applications').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  
  const formattedData = data.map(app => ({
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
  }));
  res.json(formattedData);
});

// 提交新申请
app.post('/api/applications', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase 未配置' });
  const app = req.body;
  const newAppId = `APP-${new Date().toISOString().replace(/[-:T]/g, '').slice(0, 8)}-${Math.floor(Math.random() * 1000)}`;
  
  const insertData = {
    id: newAppId,
    pet_id: app.petId,
    pet_name: app.petName,
    applicant_name: app.applicantName,
    applicant_email: app.applicantEmail,
    applicant_phone: app.applicantPhone,
    applicant_job: app.applicantJob,
    applicant_age: app.applicantAge,
    housing_type: app.housingType,
    housing_ownership: app.housingOwnership,
    has_protection_net: app.hasProtectionNet,
    status: '待审核',
    apply_time: new Date().toLocaleString(),
    location: app.location,
    responses: app.responses || []
  };

  const { data, error } = await supabase.from('applications').insert([insertData]).select().single();
  if (error) return res.status(500).json({ error: error.message });
  
  res.status(201).json({
    ...app,
    id: data.id,
    status: data.status,
    applyTime: data.apply_time
  });
});

// 更新申请状态
app.put('/api/applications/:id/status', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase 未配置' });
  const { id } = req.params;
  const { status } = req.body;
  
  const { data, error } = await supabase.from('applications').update({ status }).eq('id', id).select().single();
  if (error) return res.status(500).json({ error: error.message });
  
  res.json({ message: '状态更新成功', application: data });
});

// ----------------------
// API 路由: 用户与收藏
// ----------------------

// 用户注册/登录 (简单版本，只认 email)
app.post('/api/users/register', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase 未配置' });
  const { email, name } = req.body;
  if (!email || !name) return res.status(400).json({ error: '需提供邮箱和昵称' });

  // 检查是否已有该用户
  const { data: existingUser } = await supabase.from('users').select('*').eq('email', email).single();
  if (existingUser) {
    return res.json({ message: '登录成功', user: existingUser });
  }

  // 没有则注册
  const { data, error } = await supabase.from('users').insert([{ email, name }]).select().single();
  if (error) return res.status(500).json({ error: error.message });
  
  res.status(201).json({ message: '注册成功', user: data });
});

// 获取某用户的收藏列表
app.get('/api/favorites/:email', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase 未配置' });
  const { email } = req.params;
  
  const { data, error } = await supabase.from('favorites').select('pet_id').eq('user_email', email);
  if (error) return res.status(500).json({ error: error.message });
  
  res.json(data.map(d => d.pet_id));
});

// 添加收藏
app.post('/api/favorites', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase 未配置' });
  const { email, petId } = req.body;
  
  const favId = `FAV-${Date.now()}`;
  const { data, error } = await supabase.from('favorites').insert([{ id: favId, user_email: email, pet_id: petId }]).select().single();
  
  // 忽略唯一键冲突错误（已收藏的情况）
  if (error && error.code !== '23505') return res.status(500).json({ error: error.message });
  
  res.status(201).json({ message: '收藏成功' });
});

// 取消收藏
app.delete('/api/favorites/:email/:petId', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase 未配置' });
  const { email, petId } = req.params;
  
  const { error } = await supabase.from('favorites').delete().eq('user_email', email).eq('pet_id', petId);
  if (error) return res.status(500).json({ error: error.message });
  
  res.json({ message: '取消收藏成功' });
});

// 提供一个简单的健康检查接口
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', supabaseConfigured: !!supabase });
});

app.listen(port, () => {
  console.log(`🚀 API 服务器运行在 http://localhost:${port}`);
  if (!supabase) {
    console.warn('⚠️ 提醒: Supabase 客户端未初始化。请确保 .env 中有正确的秘钥，否则接口将返回错误。');
  }
});
