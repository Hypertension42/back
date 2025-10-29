import { IsString, IsNotEmpty, IsUUID, MinLength, MaxLength } from 'class-validator';

export class DialogueMessageDto {
  @IsString()
  @IsNotEmpty({ message: '用户ID不能为空' })
  @MinLength(1, { message: '用户ID不能为空' })
  userId: string;

  @IsString()
  @IsNotEmpty({ message: '用户输入不能为空' })
  @MinLength(1, { message: '用户输入不能为空' })
  @MaxLength(1000, { message: '用户输入不能超过1000个字符' })
  userInput: string;

  constructor(userId?: string, userInput?: string) {
    this.userId = userId || '';
    this.userInput = userInput || '';
  }
}