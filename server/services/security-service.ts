import { randomBytes, createHash } from 'crypto';
import speakeasy from 'speakeasy';

export class SecurityService {
  // Generate 2FA secret
  static generate2FASecret(): { secret: string; backupCodes: string[] } {
    const secret = speakeasy.generateSecret({
      name: 'Capital Bankers',
      length: 32
    });
    
    const backupCodes = Array.from({ length: 10 }, () => 
      randomBytes(4).toString('hex').toUpperCase()
    );
    
    return {
      secret: secret.base32,
      backupCodes
    };
  }

  // Verify 2FA token
  static verify2FAToken(secret: string, token: string): boolean {
    return speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
      window: 2
    });
  }

  // Generate SMS verification code
  static generateSMSCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Generate secure session token
  static generateSecureToken(): string {
    return randomBytes(32).toString('hex');
  }

  // Hash sensitive data
  static hashData(data: string): string {
    return createHash('sha256').update(data).digest('hex');
  }

  // Validate password strength
  static validatePasswordStrength(password: string): {
    isValid: boolean;
    score: number;
    issues: string[];
  } {
    const issues: string[] = [];
    let score = 0;

    if (password.length >= 8) score += 1;
    else issues.push('Password must be at least 8 characters');

    if (/[A-Z]/.test(password)) score += 1;
    else issues.push('Password must contain uppercase letters');

    if (/[a-z]/.test(password)) score += 1;
    else issues.push('Password must contain lowercase letters');

    if (/\d/.test(password)) score += 1;
    else issues.push('Password must contain numbers');

    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 1;
    else issues.push('Password must contain special characters');

    return {
      isValid: score >= 4,
      score,
      issues
    };
  }
}