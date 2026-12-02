const userRepository = require('../repository/user-repository');
const { AppError, isValidObjectId } = require('../utils/errors');


class UserService {
    constructor() {
        this.userRepository = userRepository;
    }

    async signUp(userData) {
        try {
            const existingUser = await this.userRepository.findByEmail(userData.email);
            if (existingUser) {
                throw new Error('User with this email already exists');
            }
            const newUser = await this.userRepository.create(userData);
            return newUser;
        } catch (error) {
            throw error;
        }
    }
    async getUserByEmail(email) {
        try {
            const user = await this.userRepository.findByEmail(email);
           
            return user;
        } catch (error) {
            throw error;
        }
    }
    async getUserById(id) {
        try {
            if (!isValidObjectId(id)) {
                throw new AppError(400, 'Invalid user id');
            }
            const user = await this.userRepository.findById(id);
            if (!user) {
                throw new AppError(404, 'User not found');
            }
            const userObj = user.toObject();
            delete userObj.password;
            return userObj;
        } catch (error) {
            throw error;
        }
    }
    async signIn(userData) {
        try {
        const user = await this.getUserByEmail(userData.email);
        // Same message for unknown email and wrong password, so login
        // does not reveal whether an account exists.
        if (!user) {
            throw new AppError(401, 'Invalid email or password');
        }
        if(!(await user.comparePassword(userData.password))) {
            throw new AppError(401, 'Invalid email or password');
        }
        const token = user.genJWT();
        return { user, token };
        } catch (error) {
            throw error;
        }
    }
}

module.exports = new UserService();
