import cardService from '../../Logic/Services/CardService.js';
import cardRepository from '../../Data Access/Repositories/CardRepository.js';
import gameRepository from '../../Data Access/Repositories/GameRepository.js';

jest.mock('../../Data Access/Repositories/CardRepository.js');
jest.mock('../../Data Access/Repositories/GameRepository.js');

describe('CardService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createCard', () => {
        test('creates a card with the send values', async () => {
            gameRepository.findById.mockResolvedValue({id:1});
            cardRepository.create.mockResolvedValue({id: 5, color: 'blue', value: '3'});

            const result = await cardService.createCard({color: 'blue', value: '3', gameId:1});

            expect(cardRepository.create).toHaveBeenCalledWith({
                color: 'blue', value: '3', gameId:1, location:'deck', playedAt:null
            });
            expect(result).toEqual({id: 5, color: 'blue', value: '3'});
        });

        test('throws a 400 if there are missing mandatory fields', async () => {
            await expect(cardService.createCard({color: 'blue'})).rejects.toMatchObject({
                statusCode: 400
            });
        });

        test('throws 400 if the color is not valid', async () => {
            await expect(cardService.createCard({color: 'turquoise', value: '3', gameId:1})).rejects.toMatchObject({
                statusCode: 400
            });
        });

        test('throws 400 if the location is not valid', async () => {
            await expect(cardService.createCard({color: 'blue', value: '3', gameId:1, location: 'Jupiter'})).rejects.toMatchObject({
                statusCode: 400
            });
        })

        test('throws 400 if the id doesnt exist', async () => {
            gameRepository.findById.mockResolvedValue(null);
            await expect(cardService.createCard({color: 'blue', value: '3', gameId:1})).rejects.toMatchObject({statusCode: 400});

        })
    });

    describe('getAllCards', () => {
        test('Get all cards', async () => {
            cardRepository.findAll.mockResolvedValue([{id:1},{id:2}]);

            const result = await cardService.getAllCards();

            expect(cardRepository.findAll).toHaveBeenCalled();
            expect(result).toEqual([{id:1},{id:2}]);
        })
    });

    describe('getCardsByGame',() =>{
        test('Get cards by game', async () =>{
            cardRepository.findByGameId.mockResolvedValue([{id:1, gameId:1}]);

            const result = await cardService.getCardsByGame(1);

            expect(cardRepository.findByGameId).toHaveBeenCalledWith(1);
            expect(result).toEqual([{id:1, gameId: 1}]);
        });
    });

    describe('getCardById', () => {
        test('retrieves the card when exists', async () => {
            cardRepository.findById.mockResolvedValue({id:1});
            await expect(cardService.getCardById(1)).resolves.toEqual({id:1});
        });

        test('throws a 404 if it doesnt exists', async () => {
            cardRepository.findById.mockResolvedValue(null);
            await expect(cardService.getCardById(999)).rejects.toMatchObject({statusCode: 404});
        });
    });

    describe('update and delete card', () => {
        test('updates the card', async () => {
            cardRepository.update.mockResolvedValue({id:1, value:'9'});
            await expect(cardService.updateCard(1, {value:'9'})).resolves.toEqual({id:1, value:'9'});
        });

        test('throws a 404 if the card to update doesnt exist', async() => {
            cardRepository.update.mockResolvedValue(null);
            await expect(cardService.updateCard(999, {value:'9'})).rejects.toMatchObject({statusCode: 404});
        })

        test('delets the card', async () => {
            cardRepository.delete.mockResolvedValue(true);
            await expect(cardService.deleteCard(1)).resolves.toEqual(true);
        });

        test('throws a 404 if the card doesnt exists', async () => {
            cardRepository.delete.mockResolvedValue(false);
            await expect(cardService.deleteCard(999)).rejects.toMatchObject({statusCode: 404});
        });
    });
});