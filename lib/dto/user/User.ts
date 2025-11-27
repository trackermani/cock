export interface createUserDto {
  email: string;
  password: string;
  money: number;
}
export interface updateUserDto {
  email?: string;
  password?: string;
  money?: number;
}

export interface deleteUserDto {
  email: string;
}

export interface responseUser {
  id: string;
  email: string;
  money: number;
  createdAt: Date;
}
