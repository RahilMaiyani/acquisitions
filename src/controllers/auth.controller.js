import logger from "#config/logger.js"
import { createUser } from "#services/auth.services.js";
import { cookies } from "#utils/cookies.js";
import { formatValidationError } from "#utils/format.js";
import { jwttoken } from "#utils/jwt.js";
import { signUpSchema } from "#validations/auth.validations.js";

export const signup = async (req, res, next) => {
    try{
        const validationResult = signUpSchema.safeParse(req.body);

        if(!validationResult.success){
            return res.status(400).json({
                error: 'Validation failed',
                details: formatValidationError(validationResult.error)
            });
        }

        const { name, email, password, role } = validationResult.data;

        const user = await createUser(name, email, password, role);

        const token = await jwttoken.sign({id: user.id, name: user.name, email: user.email, role: user.role});

        cookies.set(res, 'token', token);

        logger.info(`User registered successfully :${email}`); 

        res.status(201).json({
            message: "User registered",
            user: {
                id: user.id, 
                name: user.name, 
                email: user.email, 
                role: user.role,
            }
        });
    }
    catch(e){
        logger.error('Signup error', e);

        if(e.message === 'User with this email already exists'){
            return res.status(409).json({ error: 'Email already exist'});
        }

        next(e);
    }
}