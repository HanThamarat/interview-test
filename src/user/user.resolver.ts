import { Args, Query, Resolver } from '@nestjs/graphql';
import { User } from './user.model.js';
import { UserService } from './user.service.js';

@Resolver()
export class UserResolver {
  constructor(private readonly userService: UserService) {}

  @Query(() => User, { nullable: true })
  user(@Args('name') name: string): Promise<User | null> {
    return this.userService.getUser(name);
  }
}
