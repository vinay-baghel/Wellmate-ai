
import api from "./api";

import type {
  AuthResponse,
  LoginData,
  RegisterData,
  UpdateProfileData,
  ChangePasswordData,
} from "../types/auth.types";

export const registerUser = async (
  data: RegisterData
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    "/auth/register",
    data
  );

  return response.data;
};

export const loginUser = async (
  data: LoginData
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    "/auth/login",
    data
  );

  return response.data;
};

export const getCurrentUser = async (): Promise<AuthResponse> => {
  const response = await api.get<AuthResponse>("/auth/me");

  return response.data;
};

export const logoutUser = async (): Promise<void> => {
  await api.post("/auth/logout");
};

export const updateProfile = async (
  data: UpdateProfileData
): Promise<AuthResponse> => {
  const response = await api.patch<AuthResponse>(
    "/auth/profile",
    data
  );

  return response.data;
};

export const changePassword = async (
  data: ChangePasswordData
): Promise<{ success: boolean; message: string }> => {
  const response = await api.patch("/auth/change-password", data);

  return response.data;
};
