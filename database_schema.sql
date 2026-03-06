-- Supabase SQL 建表脚本

-- 1. 宠物表 (Pets)
CREATE TABLE IF NOT EXISTS public.pets (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  species TEXT NOT NULL, -- 狗狗, 猫咪
  breed TEXT NOT NULL,
  gender TEXT NOT NULL, -- 公, 母
  age TEXT NOT NULL,
  status TEXT NOT NULL, -- 求领养, 急寻找, 已领养, 待发布
  location TEXT NOT NULL,
  district TEXT NOT NULL,
  image_url TEXT NOT NULL,
  publish_date TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.pets DISABLE ROW LEVEL SECURITY;

-- 2. 申请表 (Applications)
CREATE TABLE IF NOT EXISTS public.applications (
  id TEXT PRIMARY KEY,
  pet_id TEXT NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
  pet_name TEXT NOT NULL,
  applicant_name TEXT NOT NULL,
  applicant_email TEXT NOT NULL,
  applicant_phone TEXT NOT NULL,
  applicant_job TEXT NOT NULL,
  applicant_age INTEGER NOT NULL,
  housing_type TEXT NOT NULL,
  housing_ownership TEXT NOT NULL,
  has_protection_net BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL, -- 待审核, 面试中, 家访中, 已通过, 已拒绝
  apply_time TEXT NOT NULL,
  location TEXT NOT NULL,
  responses JSONB DEFAULT '[]', -- 存储问答列表 [{question, answer}]
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.applications DISABLE ROW LEVEL SECURITY;

-- 3. 聊天会话表 (Chat Sessions) - 可选
CREATE TABLE IF NOT EXISTS public.chat_sessions (
  id TEXT PRIMARY KEY,
  other_party_name TEXT NOT NULL,
  other_party_avatar TEXT NOT NULL,
  last_message TEXT,
  last_time TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.chat_sessions DISABLE ROW LEVEL SECURITY;

-- 4. 聊天消息记录 (Messages) - 可选
CREATE TABLE IF NOT EXISTS public.messages (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES public.chat_sessions(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL, -- 'me' or 'other'
  content TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  is_me BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.messages DISABLE ROW LEVEL SECURITY;

-- 5. 用户表 (Users)
CREATE TABLE IF NOT EXISTS public.users (
  email TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;

-- 6. 收藏表 (Favorites)
CREATE TABLE IF NOT EXISTS public.favorites (
  id TEXT PRIMARY KEY,
  user_email TEXT NOT NULL REFERENCES public.users(email) ON DELETE CASCADE,
  pet_id TEXT NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_email, pet_id)
);
ALTER TABLE public.favorites DISABLE ROW LEVEL SECURITY;

-- 插入一些初始 Mock 数据供测试 (根据 constants.ts 中的数据)
INSERT INTO public.pets (id, name, species, breed, gender, age, status, location, district, image_url, publish_date, tags)
VALUES
  ('PET-20231012', '糯米 (Mochi)', '猫咪', '美国短毛猫', '公', '8个月', '求领养', '望京', '朝阳区', 'https://lh3.googleusercontent.com/aida-public/AB6AXuDkZ2lLN3eAuuDX-fSfRQYoLGrV3xapcJ-p3JC3iVkel1el3dlM-RPAPoGN5C43LzO_4pnQB4AhnEra03dHs8em90cNU4fE4F-tXkP-I1-WbrYLdDsHDTkcvJ2CpIdR9gnJdACjgIwmjgL7CzhyI9E3jkBprk8hJkTor6LedMWnq52YbmMp_hV64eyBcxjeRF4hFv3xz9CmxOBpzjfWhlLkmgCFwfDW6fuu16MnXMiMSxfvX8M-Py-vjA08EsYsuvYuW2zrad8kSKo', '2023-10-12', ARRAY['已疫苗']),
  ('PET-20231105', '奥利奥 (Oreo)', '狗狗', '边境牧羊犬', '母', '2岁', '急寻找', '中关村', '海淀区', 'https://lh3.googleusercontent.com/aida-public/AB6AXuCwBuDARTJpzL7fK2N7on4jTBOHAbDcjDYE_pb18a_YCcEO9yQIkMgeeYktp5ifQVy_XXZjSQ9NYtkMwKEDSgLKMbsgwDpMmcuh5uXYrMKzs-6N4Mb4sLBMQsTzJLkPwU3OZzH9BrO7w7H-KwpQtL1NpGpO-e4TV7qa3zivjdbdXRSXIKNhOPLeH6pwHqz7tq-zQKfwqNkL7HYxZQOHjZJQBzZp3M02HwH7K3EfhjVmCBHALjdlWCKkiQPGMKefHVFD1lzFz8uljmQ', '2023-11-05', ARRAY['已绝育']),
  ('PET-20231106', '花花 (Flora)', '猫咪', '中华田园猫', '母', '4个月', '求领养', '什刹海', '西城区', 'https://lh3.googleusercontent.com/aida-public/AB6AXuCT0ChorgpfPr_AjUYC6pHxsSPToKzuTg4lEN4DQ06pR8-O6kJ4i7_JLKVmUR9sZ9ta192q0ijJcbI0D41VaQ-maJ0L3bcFc6EAbXsAm5Bcu_qrU4M6-GwBke3sXCpDKux0p1Vk4pa9wKsbvVCNozZmSCW5AUyLO4aOU0DdpochmQdwYQ_PEDcIgGaKToWkqQwRSitActrG-SHgj8XlwCKT26njH2ailsUeAHjb7p-cocNZao4fR78n72lqbIMkvDwm9casDgUglCE', '2023-11-06', ARRAY['亲人温顺']),
  ('PET-20231107', '土豆 (Potato)', '狗狗', '柴犬混血', '公', '1.5岁', '求领养', '安定门', '东城区', 'https://lh3.googleusercontent.com/aida-public/AB6AXuAPnqv-KrIEsnyNSCSIyLkoFje0G2Q4i1C1umhF9r_RjCFay-oC9CCtj5UnzSK4J2qAU82MRE5VG4e45z_-hkIYiCGtQf97tBkIYoC9-xgA12wfQJ__Ba1bJhGsjEWEQdsNnvBQjhuytYR-YQgXJkjQ4CPfiJlkXSni8LTvY8JYLk3ehZNvjnQzPTZJgvynvsI0A9QIADQZdJh3TeGUzrzjPF1-DPGSZtfmxsGcpqilMGO8VkdgXA2QJlXJu4OLxYNCeRjvmBlvW7o', '2023-11-07', ARRAY['已疫苗'])
ON CONFLICT DO NOTHING;

INSERT INTO public.applications (id, pet_id, pet_name, applicant_name, applicant_email, applicant_phone, applicant_job, applicant_age, housing_type, housing_ownership, has_protection_net, status, apply_time, location, responses)
VALUES
  ('APP-20231024-001', 'PET-20231107', 'Buddy', '张伟', 'zhangsan@email.com', '138 **** 5678', '互联网产品经理', 28, '普通住宅 (85㎡)', '自有住房', true, '待审核', '2023-10-24 14:30', '朝阳区 望京', '[{"answer": "我一直非常喜欢金毛这个品种，它们温顺且聪明。关注领养中心很久了，看到 Buddy 的介绍觉得它非常有眼缘。我目前生活稳定，有足够的时间和精力给它一个温暖的家。", "question": "1. 为什么想要领养 Buddy？"}, {"answer": "是的，全家人（我与妻子）都非常支持。", "question": "2. 家人是否全部同意领养？"}, {"answer": "我在互联网行业工作，但目前公司政策允许每周 2 天居家办公。平日下班后晚上可以保证 3 小时以上陪伴，周末全天。早晚各一次 45 分钟左右的遛狗时间。", "question": "3. 每天能陪伴宠物的时间大约多久？"}, {"answer": "小时候家里养过中华田园犬。目前家中没有其他宠物，Buddy 将是家中唯一的毛孩子。", "question": "4. 是否有养犬经验？目前家中是否有其他宠物？"}]'::jsonb),
  ('APP-20231026-002', 'PET-20231012', 'Mochi', '李四', 'lisi@email.com', '139 **** 1234', '设计师', 26, '公寓 (60㎡)', '租房居住', true, '面试中', '2023-10-26 15:20', '海淀区 中关村', '[]'::jsonb)
ON CONFLICT DO NOTHING;

