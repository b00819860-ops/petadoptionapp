export enum PetStatus {
  ADOPTABLE = '求领养',
  URGENT = '急寻找',
  ADOPTED = '已领养',
  PENDING = '待发布',
}

export enum Species {
  DOG = '狗狗',
  CAT = '猫咪',
}

export enum Gender {
  MALE = '公',
  FEMALE = '母',
}

export interface Pet {
  id: string;
  name: string;
  species: Species;
  breed: string;
  gender: Gender;
  age: string;
  status: PetStatus;
  location: string;
  district: string;
  imageUrl: string;
  publishDate: string;
  tags: string[];
  description?: string;
}

export enum ApplicationStatus {
  PENDING = '待审核',
  INTERVIEWING = '面试中',
  REJECTED = '已拒绝',
  HOME_VISIT = '家访中',
  APPROVED = '已通过',
}

export interface Application {
  id: string;
  petId: string;
  petName: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  applicantJob: string;
  applicantAge: number;
  housingType: string;
  housingOwnership: string;
  hasProtectionNet: boolean;
  status: ApplicationStatus;
  applyTime: string;
  location: string;
  responses: {
    question: string;
    answer: string;
  }[];
}

export interface Message {
  id: string;
  senderId: string;
  content: string;
  timestamp: string;
  isMe: boolean;
}

export interface ChatSession {
  id: string;
  otherPartyName: string;
  otherPartyAvatar: string;
  lastMessage: string;
  lastTime: string;
  messages: Message[];
}
