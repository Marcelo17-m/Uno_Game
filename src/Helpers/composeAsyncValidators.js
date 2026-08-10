import Result from '../Logic/Monads/result.js';

// Encadena validadores async en uno solito que es como un pipe cada uno recibe data y valida y devuelve result
//si alguno vuelve es Err, ahi mismo se corta y devuelve
//si da ok mergeamos su value con la data acumulado
//y los siguiente validadores van y avanzan al siguiente paso.
export const composeAsyncValidators =
    (...validators) =>
        async (data) => {
            const result = await validators.reduce(
                async (accPromise, validator) => {
                    const acc = await accPromise;
                    if (acc.isErr()) return acc;
 
                    const res = await validator(acc.value);
                    return res.isErr() ? res : Result.Ok({ ...acc.value, ...res.value });
                },
                Promise.resolve(Result.Ok(data))
            );
            return result;
        };

    