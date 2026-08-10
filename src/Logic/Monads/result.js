//Result monad: envuelve un valor que salió bien o mal para manejar las execpciones y que services
//Devuelva el resultado sin lanzar excepciones molestas para el programa
const Result = {
    Ok: (value) => ({
        map: (fn) => Result.Ok(fn(value)),
        mapErr: () => Result.Ok(value),
        value,
        error: null,
        isOk: () => true,
        isErr: () => false,
    }),
    Err: (error) => ({
        map: () => Result.Err(error),
        mapErr: (fn) => Result.Err(fn(error)),
        value: null,
        error,
        isOk: () => false,
        isErr: () => true,
    }),
    //Envuelve un fallo (típicamente { statusCode, message })
};

export default Result;