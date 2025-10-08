import {
  IsString,
  IsNotEmpty,
  MaxLength,
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsIn,
} from 'class-validator';

const predefinedRoles = ['ADMIN', 'PERSONAL', 'VIEWER'];
const predefinedGroups = ['GROUP_1', 'GROUP_2'];

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsIn(predefinedRoles, { each: true })
  roles: string[];

  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsIn(predefinedGroups, { each: true })
  groups: string[];
}
