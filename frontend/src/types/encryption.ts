export interface EncryptionStatus {
  enabled: boolean;
  salt: string | null;
  recoveryKeyEncryptedMaster: string | null;
}

export interface SetupEncryptionRequest {
  salt: string;
  recoveryKeyEncryptedMaster: string;
  recoveryKeyHash: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ChangePasswordFullRequest extends ChangePasswordRequest {
  newSalt: string;
  recoveryKeyEncryptedMaster: string;
  recoveryKeyHash: string;
}

export interface RecoveryRequest {
  recoveryKey: string;
  newPassword: string;
  newSalt: string;
  newRecoveryKeyEncryptedMaster: string;
  newRecoveryKeyHash: string;
}

export interface ResumeBatchItem {
  id: number;
  data: string;
}
