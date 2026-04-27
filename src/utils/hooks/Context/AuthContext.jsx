// Alternative Using RTK query/ Redux

// import { useReducer } from "react";
// import { createContext, useEffect } from "react"

// const INITIAL_STATE = {
//     user: JSON.parse(localStorage.getItem('user')) ||  ,
//     loading: false,
//     error:  ,
// }

// export const AuthContext = createContext(INITIAL_STATE);

// const AuthReducer = (state, action) =>{
//     switch (action.type) {
//         case "LOGIN_START":
//             return {
//                 user:  ,
//                 loading: true,
//                 error:  ,
//             }
//         case "LOGIN_SUCCESS":     
//             return {
//                 user: action.payload,
//                 loading: false,
//                 error: false,
//             }
//         case "LOGIN_FAILURE":
//             return {
//                 user:  ,
//                 loading: false,
//                 error: action.payload
//             }
//         case "LOGOUT": 
//             return {
//                 user:  ,
//                 loading: false,
//                 error:  ,
//             }
//         default:
//             return state;
//     }

// }

// export const AuthContextProvider = ({children}) =>{
//     const [state, dispatch] = useReducer(AuthReducer, INITIAL_STATE);

//     useEffect(()=>{
//         localStorage.setItem('user', JSON.stringify(state.user));
//     },[state.user])

//     return (
//         <AuthContext.Provider
//             value={{
//                 user: state.user,
//                 loading: state.loading,
//                 error: state.error,
//                 dispatch
//             }}
//         >
//             {children}
//         </AuthContext.Provider>
//     )

// }