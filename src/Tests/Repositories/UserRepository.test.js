import userRepository from '../../Data Access/Repositories/UserRepository.js';
import models from '../../Data Access/Models/index.js';

describe('UserRepository (end-to-end)',()=>{
    beforeAll(async ()=>{
        await models.sequelize.sync();
    });

    afterEach(async ()=>{
        await models.User.destroy({where:{},truncate:true});
    });

    it('create() inserta un usuario real en la base de datos', async()=>{
        const user = await userRepository.create({
            username:'alice',email:'alice@example.com', password:'hashed_password',});
        expect(user.id).toBeDefined();
        expect(user.username).toBe('alice');
        expect(await models.User.findAll()).toHaveLength(1);
    });

    it('findByUsername() encuentra un usuario existente', async()=>{
        await userRepository.create({ username:'bob',email:'bob@example.com',password:'x'});
        const found = await userRepository.findByUsername('bob');
        expect(found).not.toBeNull();
        expect(found.email).toBe('bob@example.com');
    });

    it('findByUsername() devuelve null si no existe', async()=>{
        expect(await userRepository.findByUsername('ghost')).toBeNull();
    });

    it('findByEmail() encuentra un usuario existente', async()=>{
        await userRepository.create({username:'carol',email:'carol@example.com', password:'x'});
        const found = await userRepository.findByEmail('carol@example.com');
        expect(found.username).toBe('carol');
    });

    it('findById() encuentra un usuario por su id autogenerado', async()=>{
        const created = await userRepository.create({username:'dave', email:'dave@example.com',password:'x'});
        const found = await userRepository.findById(created.id);
        expect(found.username).toBe('dave');
    });

    it('rechaza un username duplicado (constraint UNIQUE real de la BD)', async()=>{
        await userRepository.create({username:'eve', email:'eve1@example.com', password:'x'});
        await expect(
            userRepository.create({username:'eve', email:'eve2@example.com', password:'x'})
        ).rejects.toThrow();
    });
});