import { Pet, PetStatus, Species, Gender, Application, ApplicationStatus, ChatSession } from './types';

export const MOCK_CHATS: ChatSession[] = [
  {
    id: 'CHAT-001',
    otherPartyName: '王阿姨 (领养主)',
    otherPartyAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Wang',
    lastMessage: '好的，那我们明天下午见。',
    lastTime: '14:30',
    messages: [
      { id: 'm1', senderId: 'other', content: '你好，看到你申请领养糯米了。', timestamp: '10:00', isMe: false },
      { id: 'm2', senderId: 'me', content: '是的，王阿姨。我很喜欢它。', timestamp: '10:05', isMe: true },
      { id: 'm3', senderId: 'other', content: '好的，那我们明天下午见。', timestamp: '14:30', isMe: false },
    ]
  },
  {
    id: 'CHAT-002',
    otherPartyName: '李先生 (领养主)',
    otherPartyAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Li',
    lastMessage: '奥利奥最近打过疫苗了吗？',
    lastTime: '昨天',
    messages: [
      { id: 'm1', senderId: 'me', content: '您好，我想了解一下奥利奥的情况。', timestamp: '昨天 10:00', isMe: true },
      { id: 'm2', senderId: 'other', content: '奥利奥最近打过疫苗了吗？', timestamp: '昨天 10:30', isMe: false },
    ]
  }
];

export const MOCK_PETS: Pet[] = [
  {
    id: 'PET-20231012',
    name: '糯米 (Mochi)',
    species: Species.CAT,
    breed: '美国短毛猫',
    gender: Gender.MALE,
    age: '8个月',
    status: PetStatus.ADOPTABLE,
    location: '望京',
    district: '朝阳区',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDkZ2lLN3eAuuDX-fSfRQYoLGrV3xapcJ-p3JC3iVkel1el3dlM-RPAPoGN5C43LzO_4pnQB4AhnEra03dHs8em90cNU4fE4F-tXkP-I1-WbrYLdDsHDTkcvJ2CpIdR9gnJdACjgIwmjgL7CzhyI9E3jkBprk8hJkTor6LedMWnq52YbmMp_hV64eyBcxjeRF4hFv3xz9CmxOBpzjfWhlLkmgCFwfDW6fuu16MnXMiMSxfvX8M-Py-vjA08EsYsuvYuW2zrad8kSKo',
    publishDate: '2023-10-12',
    tags: ['已疫苗'],
  },
  {
    id: 'PET-20231105',
    name: '奥利奥 (Oreo)',
    species: Species.DOG,
    breed: '边境牧羊犬',
    gender: Gender.FEMALE,
    age: '2岁',
    status: PetStatus.URGENT,
    location: '中关村',
    district: '海淀区',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCwBuDARTJpzL7fK2N7on4jTBOHAbDcjDYE_pb18a_YCcEO9yQIkMgeeYktp5ifQVy_XXZjSQ9NYtkMwKEDSgLKMbsgwDpMmcuh5uXYrMKzs-6N4Mb4sLBMQsTzJLkPwU3OZzH9BrO7w7H-KwpQtL1NpGpO-e4TV7qa3zivjdbdXRSXIKNhOPLeH6pwHqz7tq-zQKfwqNkL7HYxZQOHjZJQBzZp3M02HwH7K3EfhjVmCBHALjdlWCKkiQPGMKefHVFD1lzFz8uljmQ',
    publishDate: '2023-11-05',
    tags: ['已绝育'],
  },
  {
    id: 'PET-20231106',
    name: '花花 (Flora)',
    species: Species.CAT,
    breed: '中华田园猫',
    gender: Gender.FEMALE,
    age: '4个月',
    status: PetStatus.ADOPTABLE,
    location: '什刹海',
    district: '西城区',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCT0ChorgpfPr_AjUYC6pHxsSPToKzuTg4lEN4DQ06pR8-O6kJ4i7_JLKVmUR9sZ9ta192q0ijJcbI0D41VaQ-maJ0L3bcFc6EAbXsAm5Bcu_qrU4M6-GwBke3sXCpDKux0p1Vk4pa9wKsbvVCNozZmSCW5AUyLO4aOU0DdpochmQdwYQ_PEDcIgGaKToWkqQwRSitActrG-SHgj8XlwCKT26njH2ailsUeAHjb7p-cocNZao4fR78n72lqbIMkvDwm9casDgUglCE',
    publishDate: '2023-11-06',
    tags: ['亲人温顺'],
  },
  {
    id: 'PET-20231107',
    name: '土豆 (Potato)',
    species: Species.DOG,
    breed: '柴犬混血',
    gender: Gender.MALE,
    age: '1.5岁',
    status: PetStatus.ADOPTABLE,
    location: '安定门',
    district: '东城区',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAPnqv-KrIEsnyNSCSIyLkoFje0G2Q4i1C1umhF9r_RjCFay-oC9CCtj5UnzSK4J2qAU82MRE5VG4e45z_-hkIYiCGtQf97tBkIYoC9-xgA12wfQJ__Ba1bJhGsjEWEQdsNnvBQjhuytYR-YQgXJkjQ4CPfiJlkXSni8LTvY8JYLk3ehZNvjnQzPTZJgvynvsI0A9QIADQZdJh3TeGUzrzjPF1-DPGSZtfmxsGcpqilMGO8VkdgXA2QJlXJu4OLxYNCeRjvmBlvW7o',
    publishDate: '2023-11-07',
    tags: ['已疫苗'],
  },
];

export const MOCK_APPLICATIONS: Application[] = [
  {
    id: 'APP-20231024-001',
    petId: 'PET-20231107',
    petName: 'Buddy',
    applicantName: '张伟',
    applicantEmail: 'zhangsan@email.com',
    applicantPhone: '138 **** 5678',
    applicantJob: '互联网产品经理',
    applicantAge: 28,
    housingType: '普通住宅 (85㎡)',
    housingOwnership: '自有住房',
    hasProtectionNet: true,
    status: ApplicationStatus.PENDING,
    applyTime: '2023-10-24 14:30',
    location: '朝阳区 望京',
    responses: [
      {
        question: '1. 为什么想要领养 Buddy？',
        answer: '我一直非常喜欢金毛这个品种，它们温顺且聪明。关注领养中心很久了，看到 Buddy 的介绍觉得它非常有眼缘。我目前生活稳定，有足够的时间和精力给它一个温暖的家。',
      },
      {
        question: '2. 家人是否全部同意领养？',
        answer: '是的，全家人（我与妻子）都非常支持。',
      },
      {
        question: '3. 每天能陪伴宠物的时间大约多久？',
        answer: '我在互联网行业工作，但目前公司政策允许每周 2 天居家办公。平日下班后晚上可以保证 3 小时以上陪伴，周末全天。早晚各一次 45 分钟左右的遛狗时间。',
      },
      {
        question: '4. 是否有养犬经验？目前家中是否有其他宠物？',
        answer: '小时候家里养过中华田园犬。目前家中没有其他宠物，Buddy 将是家中唯一的毛孩子。',
      },
    ],
  },
  {
    id: 'APP-20231026-002',
    petId: 'PET-20231012',
    petName: 'Mochi',
    applicantName: '李四',
    applicantEmail: 'lisi@email.com',
    applicantPhone: '139 **** 1234',
    applicantJob: '设计师',
    applicantAge: 26,
    housingType: '公寓 (60㎡)',
    housingOwnership: '租房居住',
    hasProtectionNet: true,
    status: ApplicationStatus.INTERVIEWING,
    applyTime: '2023-10-26 15:20',
    location: '海淀区 中关村',
    responses: [],
  },
];
