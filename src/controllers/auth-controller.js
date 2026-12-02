const userService = require('../services/user-service');
const { sendSuccess, sendError } = require('../utils/errors');


const signUp = async (req, res) => {
    const { name, email, password } = req.body;
    try {
        if (!name || !name.trim() || !email || !email.trim() || !password) {
            return sendError(res, { status: 400, message: 'Name, email and password are required' });
        }
        const newUser = await userService.signUp({ name: name.trim(), email: email.trim(), password });
        const userObj = newUser.toObject();
        delete userObj.password;
        return sendSuccess(res, 201, 'User created successfully', { user: userObj });
    } catch (error) {
        return sendError(res, error, 400);
    }
}

const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        if (!email || !password) {
            return sendError(res, { status: 401, message: 'Email and password are required' });
        }
        const { token } = await userService.signIn({ email, password });
        return sendSuccess(res, 200, 'Login successful', { token });
    } catch (error) {
        return sendError(res, error, 401);
    }
};

module.exports = {
    signUp,
    login
};
