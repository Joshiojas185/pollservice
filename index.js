
// // const express = require('express');
// // const http = require('http');
// // const socketIo = require('socket.io');
// // const cors = require('cors'); // latest change

// // const app = express();
// // const server = http.createServer(app);
// // // const io = socketIo(server);
// // const io = socketIo(server, { // latest change
// //     cors: {
// //         origin: '*', // Replace with your frontend URL
// //         methods: ['GET', 'POST'],
// //         allowedHeaders: ['my-custom-header'],
// //         credentials: true // Allow credentials (cookies, authorization headers, etc.)
// //     }
// // });

// // let rooms = {}; // Store room data

// // app.use(cors()); // latest change
// // app.use(express.static('poll'));

// // io.on('connection', (socket) => {
// //     console.log('A user connected:', socket.id);

// //     socket.on('joinRoom', (roomName, playerName) => {

// //         if (rooms[roomName] && !rooms[roomName].isAvailable) {
           
// //             io.to(socket.id).emit('roomNotAvailable', { message:
// //                  "Thank you for joining the quiz! You will be redirected shortly.", image: 'thank-you.png' });
// //             return; 
// //         }

// //         socket.join(roomName);
// //         if (!rooms[roomName]) {
// //             rooms[roomName] = {
// //                 players: [],
// //                 host: socket.id,
// //                 quizQuestions: [],
// //                 currentQuestionIndex: 0,
// //                 quizStarted: false,
// //                 votes: [],
// //                 currentQuestionTime: 15,
// //                 timerInterval: null,
// //                 timerPerQuestion: 15,
// //                 votingAllowed: false,
// //                 isAvailable: true
// //             };
// //         }
// //         rooms[roomName].players.push({ id: socket.id, name: playerName });
// //         io.to(roomName).emit('updatePlayers', rooms[roomName].players);
        
// //         // Check if the quiz has started and send the current question
// //         if (rooms[roomName].quizStarted) {
// //             const currentQuestion = rooms[roomName].quizQuestions[rooms[roomName].currentQuestionIndex];
// //             io.to(socket.id).emit('quizStarted', currentQuestion);
// //         }
        
// //         if (socket.id === rooms[roomName].host) {
// //             io.to(socket.id).emit('hostAssigned');
// //         }
// //     });

// //     // Handles quiz locking
// //     socket.on('lockQuiz', (roomName) => {
// //         rooms[roomName].isAvailable = false; // Set the room as not available
// //         io.to(roomName).emit('quizLocked', { message: "Thank you for joining the quiz! You will be redirected shortly.", image: 'thank-you.png' }); // Notify all users in the room
// //     });

// //     // Handle quiz file upload
// //     socket.on('uploadQuiz', (roomName, quizJson, timerPerQuestion) => {
// //         if (socket.id === rooms[roomName].host) {
// //             try {
// //                 rooms[roomName].quizQuestions = JSON.parse(quizJson).questions;
// //                 rooms[roomName].votes = Array(rooms[roomName].quizQuestions.length).fill().map(() => ({ A: 0, B: 0, C: 0, D: 0 }));
// //                 rooms[roomName].timerPerQuestion = timerPerQuestion;
// //                 io.to(roomName).emit('quizUploaded', rooms[roomName].quizQuestions.length);
// //             } catch (err) {
// //                 console.error('Invalid JSON format:', err);
// //             }
// //         }
// //     });

// //     // Start the quiz
// //     socket.on('startQuiz', (roomName) => {
// //         if (socket.id === rooms[roomName].host && rooms[roomName].quizQuestions.length > 0) {
// //             rooms[roomName].quizStarted = true;
// //             rooms[roomName].currentQuestionIndex = 0; // Reset to the first question
// //             io.to(roomName).emit('quizStarted', rooms[roomName].quizQuestions[rooms[roomName].currentQuestionIndex]);
// //             startTimer(roomName, rooms[roomName].timerPerQuestion); // Start the timer for the first question
// //         }
// //     });


// //     function startTimer(roomName, duration) {
// //         timeLeft = duration; // Set the global timeLeft
// //         rooms[roomName].votingAllowed = true; // Allow voting initially
// //         rooms[roomName].timerInterval = setInterval(() => {
// //             if (timeLeft <= 0) {
// //                 clearInterval(rooms[roomName].timerInterval);
// //                 rooms[roomName].votingAllowed = false; // Disallow voting after timer ends
// //                 io.to(roomName).emit('showPoll', rooms[roomName].votes[rooms[roomName].currentQuestionIndex]);
// //                 io.to(roomName).emit('timerEnded'); // Emit event to notify timer ended
// //             } else {
// //                 io.to(roomName).emit('updateTimer', timeLeft); // Send the remaining time to clients
// //                 timeLeft--; // Decrement timeLeft
// //             }
// //         }, 1000);
// //     }

// //     // Receive votes
// //     socket.on('vote', (roomName, option) => {
// //         if (rooms[roomName].quizStarted && rooms[roomName].votingAllowed && rooms[roomName].votes[rooms[roomName].currentQuestionIndex][option] !== undefined) {
// //             rooms[roomName].votes[rooms[roomName].currentQuestionIndex][option]++;
// //             io.to(roomName).emit('updateVotes', rooms[roomName].votes[rooms[roomName].currentQuestionIndex]);
// //         }
// //     });
     
// //     // Handles floating reactions
// //     socket.on('sendEmoji', (roomName, emoji, position) => {
// //         // Emit the emoji to all clients in the room
// //         io.to(roomName).emit('receiveEmoji', emoji, position);
// //     });

// //     socket.on('nextQuestion', (roomName) => {
// //         if (socket.id === rooms[roomName].host && rooms[roomName].currentQuestionIndex < rooms[roomName].quizQuestions.length - 1) {
// //             rooms[roomName].currentQuestionIndex++;
// //             clearInterval(rooms[roomName].timerInterval); // Clear the previous timer
// //             io.to(roomName).emit('nextQuestion', rooms[roomName].quizQuestions[rooms[roomName].currentQuestionIndex]);
            
// //             // Start the timer for the next question
// //             startTimer(roomName, rooms[roomName].timerPerQuestion);
// //         } else if (rooms[roomName].currentQuestionIndex === rooms[roomName].quizQuestions.length - 1) {
// //             io.to(roomName).emit('quizEnded');
// //         }
// //     });

// //     socket.on('timerEnded', (roomName) => {
// //         // Emit to all clients in the room that the timer has ended
// //         io.to(roomName).emit('timerEnded'); 
// //     });

// //     // Handle disconnect
// //     socket.on('disconnect', () => {
// //         for (const roomName in rooms) {
// //             rooms[roomName].players = rooms[roomName].players.filter(p => p.id !== socket.id);
// //             if (socket.id === rooms[roomName].host) {
// //                 rooms[roomName].host = rooms[roomName].players.length > 0 ? rooms[roomName].players[0].id : null;
// //                 if (rooms[roomName].host) io.to(rooms[roomName].host).emit('hostAssigned');
// //             }
// //             io.to(roomName).emit('updatePlayers', rooms[roomName].players);
// //         }
// //     });
// // });

// // // server.listen(5000, () => console.log('Server running on http://localhost:5000'));


// // // server.listen(5000, '192.168.29.153', () => console.log('Server running on http://192.168.29.153:5000'));


// // const PORT = process.env.PORT || 5000;
// // const HOST = '0.0.0.0'; // Change from '192.168.29.153' to '0.0.0.0'

// // server.listen(PORT, HOST, () => {
// //   console.log(`Server running on ${HOST}:${PORT}`);
// // });





// const express = require('express');
// const http = require('http');
// const socketIo = require('socket.io');
// const cors = require('cors');

// const app = express();
// const server = http.createServer(app);
// const io = socketIo(server, {
//     cors: {
//         origin: '*',
//         methods: ['GET', 'POST'],
//         allowedHeaders: ['my-custom-header'],
//         credentials: true
//     }
// });

// let rooms = {}; // Store room data

// app.use(cors());
// app.use(express.static('poll'));

// io.on('connection', (socket) => {
//     console.log('A user connected:', socket.id);

//     // ALLOW THE FIRST USER AS WELL AS TCSHOST TO HOST THE ROOM
//     // socket.on('joinRoom', (roomName, playerName) => {
//     //     if (rooms[roomName] && !rooms[roomName].isAvailable) {
//     //         io.to(socket.id).emit('roomNotAvailable', { message: "Thank you for joining the quiz! You will be redirected shortly.", image: 'thank-you.png' });
//     //         return; 
//     //     }
    
//     //     socket.join(roomName);
        
//     //     // Initialize the room if it doesn't exist
//     //     if (!rooms[roomName]) {
//     //         rooms[roomName] = {
//     //             players: [],
//     //             hosts: [],
//     //             quizQuestions: [],
//     //             currentQuestionIndex: 0,
//     //             quizStarted: false,
//     //             votes: [],
//     //             currentQuestionTime: 15,
//     //             timerInterval: null,
//     //             timerPerQuestion: 15,
//     //             votingAllowed: false,
//     //             isAvailable: true 
//     //         };
//     //     }
    
//     //     // Add the player to the room
//     //     rooms[roomName].players.push({ id: socket.id, name: playerName });
    
//     //     // Check if the player is "tcshost" and add them as a host
//     //     if (playerName === "tcshost") {
//     //         rooms[roomName].hosts.push(socket.id); // Add to hosts array
//     //         io.to(socket.id).emit('hostAssigned'); // Notify the tcshost that they are a host
//     //     }
    
//     //     // If this is the first player, they become a host
//     //     if (rooms[roomName].players.length === 1) {
//     //         rooms[roomName].hosts.push(socket.id); // First player becomes a host
//     //         io.to(socket.id).emit('hostAssigned'); // Notify the first player that they are a host
//     //     }
    
//     //     // Notify all players in the room about the updated player list
//     //     io.to(roomName).emit('updatePlayers', rooms[roomName].players);
        
//     //     // Check if the quiz has started and send the current question
//     //     if (rooms[roomName].quizStarted) {
//     //         const currentQuestion = rooms[roomName].quizQuestions[rooms[roomName].currentQuestionIndex];
//     //         io.to(socket.id).emit('quizStarted', currentQuestion);
//     //     }
//     // });

//     // Only focused on host-> as tcshost
//     socket.on('joinRoom', (roomName, playerName) => {
//         if (rooms[roomName] && !rooms[roomName].isAvailable) {
//             io.to(socket.id).emit('roomNotAvailable', { message: "Thank you for joining the quiz! You will be redirected shortly.", image: 'thank-you.png' });
//             return; 
//         }
    
//         socket.join(roomName);
//         if (!rooms[roomName]) {
//             rooms[roomName] = {
//                 players: [],
//                 hosts: [],
//                 quizQuestions: [],
//                 currentQuestionIndex: 0,
//                 quizStarted: false,
//                 votes: [],
//                 currentQuestionTime: 15,
//                 timerInterval: null,
//                 timerPerQuestion: 15,
//                 votingAllowed: false,
//                 isAvailable: true 
//             };
//         }
    
//         // Add the player to the room
//         rooms[roomName].players.push({ id: socket.id, name: playerName });
    
//         // Check if the player is "tcshost" and add them as a host
//         if (playerName === "tcshost") {
//             rooms[roomName].hosts.push(socket.id); // Add to hosts array
//             io.to(socket.id).emit('hostAssigned'); // Notify the tcshost that they are a host
    
//             // If the quiz has already started, send the current question and next question button
//             if (rooms[roomName].quizStarted) {
//                 const currentQuestion = rooms[roomName].quizQuestions[rooms[roomName].currentQuestionIndex];
//                 io.to(socket.id).emit('quizStarted', currentQuestion);
//                 io.to(socket.id).emit('showNextQuestionButton'); // Emit event to show the next question button
//             }
//         }
    
//         // If this is the first player, they become a host
//         if (rooms[roomName].players.length === 1) {
//             rooms[roomName].hosts.push(socket.id); // First player becomes a host
//         }
    
//         // Notify all players in the room about the updated player list
//         io.to(roomName).emit('updatePlayers', rooms[roomName].players);
        
//         // Check if the quiz has started and send the current question
//         if (rooms[roomName].quizStarted) {
//             const currentQuestion = rooms[roomName].quizQuestions[rooms[roomName].currentQuestionIndex];
//             io.to(socket.id).emit('quizStarted', currentQuestion);
//         }
//     });

//     // socket.on('joinRoom', (roomName, playerName) => {
//     //     if (rooms[roomName] && !rooms[roomName].isAvailable) {
//     //         io.to(socket.id).emit('roomNotAvailable', { message: "Thank you for joining the quiz! You will be redirected shortly.", image: 'thank-you.png' });
//     //         return; 
//     //     }

//     //     socket.join(roomName);
//     //     if (!rooms[roomName]) {
//     //         rooms[roomName] = {
//     //             players: [],
//     //             hosts: [], // Change from host to hosts (array)
//     //             quizQuestions: [],
//     //             currentQuestionIndex: 0,
//     //             quizStarted: false,
//     //             votes: [],
//     //             currentQuestionTime: 15,
//     //             timerInterval: null,
//     //             timerPerQuestion: 15,
//     //             votingAllowed: false,
//     //             isAvailable: true 
//     //         };
//     //     }

//     //     // Add the player to the room
//     //     rooms[roomName].players.push({ id: socket.id, name: playerName });

//     //     // Check if the player is "tcshost" and add them as a host
//     //     if (playerName === "tcshost") {
//     //         rooms[roomName].hosts.push(socket.id); // Add to hosts array
//     //     }

//     //     // If this is the first player, they become a host
//     //     if (rooms[roomName].players.length === 1) {
//     //         rooms[roomName].hosts.push(socket.id); // First player becomes a host
//     //     }

//     //     // Notify all players in the room about the updated player list
//     //     io.to(roomName).emit('updatePlayers', rooms[roomName].players);
        
//     //     // Check if the quiz has started and send the current question
//     //     if (rooms[roomName].quizStarted) {
//     //         const currentQuestion = rooms[roomName].quizQuestions[rooms[roomName].currentQuestionIndex];
//     //         io.to(socket.id).emit('quizStarted', currentQuestion);
//     //     }
        
//     //     // Notify the player if they are a host
//     //     if (rooms[roomName].hosts.includes(socket.id)) {
//     //         io.to(socket.id).emit('hostAssigned');
//     //     }
//     // });

//     socket.on('lockQuiz', (roomName) => {
//         rooms[roomName].isAvailable = false; // Set the room as not available
//         io.to(roomName).emit('quizLocked', { message: "Thank you for joining the quiz! You will be redirected shortly.", image: 'thank-you.png' }); // Notify all users in the room
//     });

//     socket.on('uploadQuiz', (roomName, quizJson, timerPerQuestion) => {
//         if (rooms[roomName].hosts.includes(socket.id)) { // Check if the user is a host
//             try {
//                 const quizData = JSON.parse(quizJson);
//                 rooms[roomName].quizQuestions = quizData.questions;
    
//                 // Initialize votes based on the number of options for each question
//                 rooms[roomName].votes = rooms[roomName].quizQuestions.map(question => {
//                     const optionCount = question.options.length;
//                     return Array(optionCount).fill(0); // Initialize votes to 0 for each option
//                 });
    
//                 rooms[roomName].timerPerQuestion = timerPerQuestion;
//                 io.to(roomName).emit('quizUploaded', rooms[roomName].quizQuestions.length);
//             } catch (err) {
//                 console.error('Invalid JSON format:', err);
//                 io.to(roomName).emit('uploadError', 'Invalid JSON format. Please check your file.');
//             }
//         } else {
//             io.to(socket.id).emit('uploadError', 'You are not authorized to upload a quiz.');
//         }
//     });

//     // socket.on('uploadQuiz', (roomName, quizJson, timerPerQuestion) => {
//     //     if (socket.id === rooms[roomName].host) {
//     //         try {
//     //             const quizData = JSON.parse(quizJson);
//     //             rooms[roomName].quizQuestions = quizData.questions;
    
//     //             // Initialize votes based on the number of options for each question
//     //             rooms[roomName].votes = rooms[roomName].quizQuestions.map(question => {
//     //                 const optionCount = question.options.length;
//     //                 return Array(optionCount).fill(0); // Initialize votes to 0 for each option
//     //             });
    
//     //             rooms[roomName].timerPerQuestion = timerPerQuestion;
//     //             io.to(roomName).emit('quizUploaded', rooms[roomName].quizQuestions.length);
//     //         } catch (err) {
//     //             console.error('Invalid JSON format:', err);
//     //         }
//     //     }
//     // });

//     // socket.on('startQuiz', (roomName) => {
//     //     if (socket.id === rooms[roomName].host && rooms[roomName].quizQuestions.length > 0) {
//     //         rooms[roomName].quizStarted = true;
//     //         rooms[roomName].currentQuestionIndex = 0; // Reset to the first question
//     //         io.to(roomName).emit('quizStarted', rooms[roomName].quizQuestions[rooms[roomName].currentQuestionIndex]);
//     //         startTimer(roomName, rooms[roomName].timerPerQuestion); // Start the timer for the first question
//     //     }
//     // });

//     socket.on('startQuiz', (roomName) => {
//         if (rooms[roomName].hosts.includes(socket.id) && rooms[roomName].quizQuestions.length > 0) {
//             rooms[roomName].quizStarted = true;
//             rooms[roomName].currentQuestionIndex = 0; // Reset to the first question
//             io.to(roomName).emit('quizStarted', rooms[roomName].quizQuestions[rooms[roomName].currentQuestionIndex]);
//             startTimer(roomName, rooms[roomName].timerPerQuestion); // Start the timer for the first question
//         } else {
//             io.to(socket.id).emit('startError', 'You are not authorized to start the quiz or there are no questions.');
//         }
//     });

//     function startTimer(roomName, duration) {
//         timeLeft = duration; // Set the global timeLeft
//         rooms[roomName].votingAllowed = true; // Allow voting initially
//         rooms[roomName].timerInterval = setInterval(() => {
//             if (timeLeft <= 0) {
//                 clearInterval(rooms[roomName].timerInterval);
//                 rooms[roomName].votingAllowed = false; // Disallow voting after timer ends
//                 io.to(roomName).emit('showPoll', rooms[roomName].votes[rooms[roomName].currentQuestionIndex]);
//                 io.to(roomName).emit('timerEnded'); // Emit event to notify timer ended
//             } else {
//                 io.to(roomName).emit('updateTimer', timeLeft); // Send the remaining time to clients
//                 timeLeft--; // Decrement timeLeft
//             }
//         }, 1000);
//     }

//     socket.on('vote', (roomName, option) => {
//         const currentQuestionIndex = rooms[roomName].currentQuestionIndex;
//         const optionIndex = option.charCodeAt(0) - 65; // Convert 'A', 'B', 'C', etc. to index 0, 1, 2, ...
        
//         if (rooms[roomName].quizStarted && rooms[roomName].votingAllowed && rooms[roomName].votes[currentQuestionIndex][optionIndex] !== undefined) {
//             rooms[roomName].votes[currentQuestionIndex][optionIndex]++;
//             io.to(roomName).emit('updateVotes', rooms[roomName].votes[currentQuestionIndex]);
//         }
//     });
         
//         // Handles floating reactions
//         socket.on('sendEmoji', (roomName, emoji, position) => {
//             // Emit the emoji to all clients in the room
//             io.to(roomName).emit('receiveEmoji', emoji, position);
//         });
    
//         socket.on('nextQuestion', (roomName) => {
//             if (rooms[roomName].hosts.includes(socket.id) && rooms[roomName].currentQuestionIndex < rooms[roomName].quizQuestions.length - 1) {
//                 rooms[roomName].currentQuestionIndex++;
//                 clearInterval(rooms[roomName].timerInterval); // Clear the previous timer
//                 io.to(roomName).emit('nextQuestion', rooms[roomName].quizQuestions[rooms[roomName].currentQuestionIndex]);
                
//                 // Start the timer for the next question
//                 startTimer(roomName, rooms[roomName].timerPerQuestion);
//             } else if (rooms[roomName].currentQuestionIndex === rooms[roomName].quizQuestions.length - 1) {
//                 io.to(roomName).emit('quizEnded');
//             }
//         });
//         // socket.on('nextQuestion', (roomName) => {
//         //     if (socket.id === rooms[roomName].host && rooms[roomName].currentQuestionIndex < rooms[roomName].quizQuestions.length - 1) {
//         //         rooms[roomName].currentQuestionIndex++;
//         //         clearInterval(rooms[roomName].timerInterval); // Clear the previous timer
//         //         io.to(roomName).emit('nextQuestion', rooms[roomName].quizQuestions[rooms[roomName].currentQuestionIndex]);
                
//         //         // Start the timer for the next question
//         //         startTimer(roomName, rooms[roomName].timerPerQuestion);
//         //     } else if (rooms[roomName].currentQuestionIndex === rooms[roomName].quizQuestions.length - 1) {
//         //         io.to(roomName).emit('quizEnded');
//         //     }
//         // });
    
//         socket.on('timerEnded', (roomName) => {
//             // Emit to all clients in the room that the timer has ended
//             io.to(roomName).emit('timerEnded'); 
//         });

//     // Other event handlers remain unchanged...

//     socket.on('disconnect', () => {
//         for (const roomName in rooms) {
//             rooms[roomName].players = rooms[roomName].players.filter(p => p.id !== socket.id);
//             rooms[roomName].hosts = rooms[roomName].hosts.filter(hostId => hostId !== socket.id); // Remove the host if they disconnect

//             // If the host disconnects, assign a new host if there are players left
//             if (rooms[roomName].hosts.length === 0 && rooms[roomName].players.length > 0) {
//                 rooms[roomName].hosts.push(rooms[roomName].players[0].id); // Assign the first player as the new host
//             }

//             io.to(roomName).emit('updatePlayers', rooms[roomName].players);
//         }
//     });
// });

// const PORT = process.env.PORT || 5000;
// const HOST = '192.168.29.153';

// server.listen(PORT, HOST, () => {
//     console.log(`Server running on ${HOST}:${PORT}`);
// });


























































const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path'); // Import path module

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST'],
        allowedHeaders: ['my-custom-header'],
        credentials: true
    }
});

let rooms = {}; // Store room data

app.use(cors());

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'poll')));

app.get('/', (req, res) => {
        res.sendFile(path.join(__dirname, 'poll', 'index.html'));
    });
    
    app.get('/development', (req, res) => {
        res.send('Poll App')
    })

io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // socket.on('joinRoom', (roomName, playerName) => {
    //     if (rooms[roomName] && !rooms[roomName].isAvailable) {
    //         io.to(socket.id).emit('roomNotAvailable', { message: "Thank you for joining the quiz! You will be redirected shortly.", image: 'thank-you.png' });
    //         return; 
    //     }
    
    //     socket.join(roomName);
    //     if (!rooms[roomName]) {
    //         rooms[roomName] = {
    //             players: [],
    //             hosts: [],
    //             quizQuestions: [],
    //             currentQuestionIndex: 0,
    //             quizStarted: false,
    //             votes: [],
    //             currentQuestionTime: 15,
    //             timerInterval: null,
    //             timerPerQuestion: 15,
    //             votingAllowed: false,
    //             isAvailable: true 
    //         };
    //     }
    
    //     // Add the player to the room
    //     rooms[roomName].players.push({ id: socket.id, name: playerName });
    
    //     // Check if the player is "tcshost" and add them as a host
    //     if (playerName === "tcshost") {
    //         rooms[roomName].hosts.push(socket.id); // Add to hosts array
    //         io.to(socket.id).emit('hostAssigned'); // Notify the tcshost that they are a host
    
    //         // If the quiz has already started, send the current question and next question button
    //         if (rooms[roomName].quizStarted) {
    //             const currentQuestion = rooms[roomName].quizQuestions[rooms[roomName].currentQuestionIndex];
    //             io.to(socket.id).emit('quizStarted', currentQuestion);
    //             io.to(socket.id).emit('showNextQuestionButton'); // Emit event to show the next question button
    //         }
    //     }
    
    //     // If this is the first player, they become a host
    //     if (rooms[roomName].players.length === 1) {
    //         rooms[roomName].hosts.push(socket.id); // First player becomes a host
    //     }
    
    //     // Notify all players in the room about the updated player list
    //     io.to(roomName).emit('updatePlayers', rooms[roomName].players);
        
    //     // Check if the quiz has started and send the current question
    //     if (rooms[roomName].quizStarted) {
    //         const currentQuestion = rooms[roomName].quizQuestions[rooms[roomName].currentQuestionIndex];
    //         io.to(socket.id).emit('quizStarted', currentQuestion);
    //     }
    // });
    
    socket.on('joinRoom', (roomName, playerData) => {
        if (rooms[roomName] && !rooms[roomName].isAvailable) {
            io.to(socket.id).emit('roomNotAvailable', { message: "Thank you for joining the quiz! You will be redirected shortly.", image: 'thank-you.png' });
            return; 
        }
    
        socket.join(roomName);
        if (!rooms[roomName]) {
            rooms[roomName] = {
                players: [],
                hosts: [],
                quizQuestions: [],
                currentQuestionIndex: 0,
                quizStarted: false,
                votes: [],
                currentQuestionTime: 15,
                timerInterval: null,
                timerPerQuestion: 15,
                votingAllowed: false,
                isAvailable: true 
            };
        }
    
        // Add the player to the room with their name and picture
        rooms[roomName].players.push({ id: socket.id, name: playerData.name, picture: playerData.picture });
    
        // Check if the player is "tcshost" and add them as a host
        if (playerData.name === "tcshost") {
            rooms[roomName].hosts.push(socket.id); // Add to hosts array
            io.to(socket.id).emit('hostAssigned'); // Notify the tcshost that they are a host
    
            // If the quiz has already started, send the current question and next question button
            if (rooms[roomName].quizStarted) {
                const currentQuestion = rooms[roomName].quizQuestions[rooms[roomName].currentQuestionIndex];
                io.to(socket.id).emit('quizStarted', currentQuestion);
                io.to(socket.id).emit('showNextQuestionButton'); // Emit event to show the next question button
            }
        }
    
        // If this is the first player, they become a host
        if (rooms[roomName].players.length === 1) {
            rooms[roomName].hosts.push(socket.id); // First player becomes a host
        }
    
        // Notify all players in the room about the updated player list
        io.to(roomName).emit('updatePlayers', rooms[roomName].players);
        
        // Check if the quiz has started and send the current question
        if (rooms[roomName].quizStarted) {
            const currentQuestion = rooms[roomName].quizQuestions[rooms[roomName].currentQuestionIndex];
            io.to(socket.id).emit('quizStarted', currentQuestion);
        }
    });

    socket.on('lockQuiz', (roomName) => {
        rooms[roomName].isAvailable = false; // Set the room as not available
        io.to(roomName).emit('quizLocked', { message: "Thank you for joining the quiz! You will be redirected shortly.", image: 'thank-you.png' }); // Notify all users in the room
    });

    socket.on('uploadQuiz', (roomName, quizJson, timerPerQuestion) => {
        if (rooms[roomName].hosts.includes(socket.id)) { // Check if the user is a host
            try {
                const quizData = JSON.parse(quizJson);
                rooms[roomName].quizQuestions = quizData.questions;
    
                // Initialize votes based on the number of options for each question
                rooms[roomName].votes = rooms[roomName].quizQuestions.map(question => {
                    const optionCount = question.options.length;
                    return Array(optionCount).fill(0); // Initialize votes to 0 for each option
                });
    
                rooms[roomName].timerPerQuestion = timerPerQuestion;
                io.to(roomName).emit('quizUploaded', rooms[roomName].quizQuestions.length);
            } catch (err) {
                console.error('Invalid JSON format:', err);
                io.to(roomName).emit('uploadError', 'Invalid JSON format. Please check your file.');
            }
        } else {
            io.to(socket.id).emit('uploadError', 'You are not authorized to upload a quiz.');
        }
    });

    socket.on('startQuiz', (roomName) => {
        if (rooms[roomName].hosts.includes(socket.id) && rooms[roomName].quizQuestions.length > 0) {
            rooms[roomName].quizStarted = true;
            rooms[roomName].currentQuestionIndex = 0; // Reset to the first question
            io.to(roomName).emit('quizStarted', rooms[roomName].quizQuestions[rooms[roomName].currentQuestionIndex]);
            startTimer(roomName, rooms[roomName].timerPerQuestion); // Start the timer for the first question
        } else {
            io.to(socket.id).emit('startError', 'You are not authorized to start the quiz or there are no questions.');
        }
    });

    function startTimer(roomName, duration) {
        timeLeft = duration; // Set the global timeLeft
        rooms[roomName].votingAllowed = true; // Allow voting initially
        rooms[roomName].timerInterval = setInterval(() => {
            if (timeLeft <= 0) {
                clearInterval(rooms[roomName].timerInterval);
                rooms[roomName].votingAllowed = false; // Disallow voting after timer ends
                io.to(roomName).emit('showPoll', rooms[roomName].votes[rooms[roomName].currentQuestionIndex]);
                io.to(roomName).emit('timerEnded'); // Emit event to notify timer ended
            } else {
                io.to(roomName).emit('updateTimer', timeLeft); // Send the remaining time to clients
                timeLeft--; // Decrement timeLeft
            }
        }, 1000);
    }

    socket.on('vote', (roomName, option) => {
        const currentQuestionIndex = rooms[roomName].currentQuestionIndex;
        const optionIndex = option.charCodeAt(0) - 65; // Convert 'A', 'B', 'C', etc. to index 0, 1, 2, ...
        
        if (rooms[roomName].quizStarted && rooms[roomName].votingAllowed && rooms[roomName].votes[currentQuestionIndex][optionIndex] !== undefined) {
            rooms[roomName].votes[currentQuestionIndex][optionIndex]++;
            io.to(roomName).emit('updateVotes', rooms[roomName].votes[currentQuestionIndex]);
        }
    });
         
    // Handles floating reactions
    socket.on('sendEmoji', (roomName, emoji, position) => {
        // Emit the emoji to all clients in the room
        io.to(roomName).emit('receiveEmoji', emoji, position);
    });
    
    socket.on('nextQuestion', (roomName) => {
        if (rooms[roomName].hosts.includes(socket.id) && rooms[roomName].currentQuestionIndex < rooms[roomName].quizQuestions.length - 1) {
            rooms[roomName].currentQuestionIndex++;
            clearInterval(rooms[roomName].timerInterval); // Clear the previous timer
            io.to(roomName).emit('nextQuestion', rooms[roomName].quizQuestions[rooms[roomName].currentQuestionIndex]);
            
            // Start the timer for the next question
            startTimer(roomName, rooms[roomName].timerPerQuestion);
        } else if (rooms[roomName].currentQuestionIndex === rooms[roomName].quizQuestions.length - 1) {
            io.to(roomName).emit('quizEnded');
        }
    });
    
    socket.on('timerEnded', (roomName) => {
        // Emit to all clients in the room that the timer has ended
        io.to(roomName).emit('timerEnded'); 
    });

    socket.on('disconnect', () => {
        for (const roomName in rooms) {
            rooms[roomName].players = rooms[roomName].players.filter(p => p.id !== socket.id);
            rooms[roomName].hosts = rooms[roomName].hosts.filter(hostId => hostId !== socket.id); // Remove the host if they disconnect

            // If the host disconnects, assign a new host if there are players left
            if (rooms[roomName].hosts.length === 0 && rooms[roomName].players.length > 0) {
                rooms[roomName].hosts.push(rooms[roomName].players[0].id); // Assign the first player as the new host
            }

            io.to(roomName).emit('updatePlayers', rooms[roomName].players);
        }
    });


});

const PORT = process.env.PORT || 4500;
// const HOST = '0.0.0.0';
server.listen(PORT,() => {
    console.log(`Server is running on port ${PORT}`);
});





// const express = require('express');
// const http = require('http');
// const socketIo = require('socket.io');
// const cors = require('cors');
// const path = require('path');
// const multer = require("multer");
// const fs = require("fs");
// const { Parser } = require('json2csv');

// const app = express();
// const server = http.createServer(app);
// const io = socketIo(server, {
//     cors: {
//         origin: '*',
//         methods: ['GET', 'POST'],
//         allowedHeaders: ['my-custom-header'],
//         credentials: true
//     }
// });

// app.use(cors());

// // app.use(express.static('reactrajasthan'));
// app.use(express.static(path.join(__dirname, 'reactrajasthan')));

// //Serve Static folders
// app.use('/poll', express.static(path.join(__dirname, 'reactrajasthan', 'poll')));

// app.use('/presentation', express.static(path.join(__dirname, 'reactrajasthan', 'presentation')));
// app.use('/scripts', express.static(path.join(__dirname, 'reactrajasthan', 'scripts')));


// app.use('/uploads', express.static('uploads'));

// const uploadFolder = path.join(__dirname, 'uploads'); 

// if (!fs.existsSync(uploadFolder)) {
//     fs.mkdirSync(uploadFolder);
// }

// const clearUploadsFolder = () => {
//     return new Promise((resolve, reject) => {
//         fs.readdir(uploadFolder, (err, files) => {
//             if (err) {
//                 console.error("Error reading upload folder:", err);
//                 reject(err);
//                 return;
//             }
//             let deletePromises = files.map(file =>
//                 fs.promises.unlink(path.join(uploadFolder, file))
//             );
//             Promise.all(deletePromises)
//                 .then(() => resolve())
//                 .catch(err => reject(err));
//         });
//     });
// };

// const storage = multer.diskStorage({
//     destination: (req, file, cb) => {
//         cb(null, uploadFolder);
//     },
//     filename: (req, file, cb) => {
//         cb(null, "slides.pdf");
//     }
// });

// const upload = multer({ storage });

// app.post("/upload", async (req, res) => {
//     try {
//         await clearUploadsFolder();
//         upload.single("pdf")(req, res, (err) => {
//             if (err) {
//                 return res.status(500).json({ message: "File upload error", error: err.message });
//             }
//             if (!req.file) {
//                 return res.status(400).json({ message: "No file uploaded" });
//             }
//             res.json({ message: "File uploaded successfully as slides.pdf" });
//         });
//     } catch (error) {
//         res.status(500).json({ message: "Error clearing folder", error: error.message });
//     }
// });

// app.get('/development', (req, res) => {
//     res.send("Hello! This is Quiz App");
// })


// // app.get('/api/export-results/:roomName', (req, res) => {
// //     const roomName = req.params.roomName;
// //     const room = rooms[roomName];

// //     if (!room) {
// //         return res.status(404).json({ message: "Room not found" });
// //     }

// //     const results = Object.entries(room.scores).map(([email, score]) => ({
// //         name: score.name,
// //         email,
// //         correct: score.correct,
// //         time: score.time
// //     }));

// //     try {
// //         const csv = new Parser().parse(results);
// //         res.header('Content-Type', 'text/csv');
// //         res.attachment(`${roomName}_quiz_results.csv`);
// //         return res.send(csv);
// //     } catch (err) {
// //         return res.status(500).json({ message: "Error generating CSV", error: err.message });
// //     }
// // });

// app.get('/api/export-results/:roomName', (req, res) => {
//     const roomName = req.params.roomName;
//     const room = rooms[roomName];

//     if (!room) {
//         return res.status(404).json({ message: "Room not found" });
//     }

//     const results = Object.entries(room.scores).map(([email, score]) => ({
//         name: score.name,
//         email,
//         correct: score.correct,
//         time: score.time
//     }));

//     // Check the query parameter for type
//     if (req.query.type === 'json') {
//         return res.json(results); // Send JSON response
//     } else {
//         try {
//             const csv = new Parser().parse(results);
//             res.header('Content-Type', 'text/csv');
//             res.attachment(`${roomName}_quiz_results.csv`);
//             return res.send(csv); // Send CSV response
//         } catch (err) {
//             return res.status(500).json({ message: "Error generating CSV", error: err.message });
//         }
//     }
// });



// let rooms = {};

// const validEmails = ['himanshu.codeup@gmail.com', 'joshiojas185@gmail.com'];

// io.on('connection', (socket) => {
//     console.log('A user connected:', socket.id);

//     socket.on('joinRoom', (roomName, playerData) => {
//         socket.join(roomName);

//         if (!rooms[roomName]) {
//             rooms[roomName] = {
//                 players: [],
//                 hosts: [],
//                 quizQuestions: [],
//                 currentQuestionIndex: 0,
//                 quizStarted: false,
//                 votes: [],
//                 currentQuestionTime: 15,
//                 timerInterval: null,
//                 timerPerQuestion: 15,
//                 votingAllowed: false,
//                 isAvailable: true,
//                 pdfPath: path.join(__dirname, 'uploads', 'slides.pdf'),
//                 currentPage: 1,
//                 chatMessages: [],
//                 scores: {},
//                 times: {}
//             };
//         }

//         const existingPlayer = rooms[roomName].players.find(p => p.email === playerData.email);

//         if (!existingPlayer) {
//             rooms[roomName].players.push({ 
//                 id: socket.id, 
//                 name: playerData.name, 
//                 picture: playerData.picture, 
//                 email: playerData.email 
//             });

//             // Initialize scores and times per email
//             rooms[roomName].scores[playerData.email] = { 
//                 name: playerData.name, 
//                 correct: 0, 
//                 time: 0 
//             };
//             rooms[roomName].times[playerData.email] = [];
//         } else {
//             existingPlayer.id = socket.id; // Update socket.id if user reconnected
//         }

//         if (validEmails.includes(playerData.email)) {
//             rooms[roomName].hosts.push(socket.id);
//             io.to(socket.id).emit('hostAssigned');
//         }

//         if (rooms[roomName].quizStarted) {
//             const currentQuestion = rooms[roomName].quizQuestions[rooms[roomName].currentQuestionIndex];
//             io.to(socket.id).emit('quizStarted', currentQuestion);
//         }

//         io.to(roomName).emit('updatePlayers', rooms[roomName].players);

//         // If there's an existing PDF, notify the user
//         if (rooms[roomName].pdfPath) {
//             io.to(socket.id).emit('pdfUploaded', `/uploads/slides.pdf`);
//             io.to(socket.id).emit('pageChanged', rooms[roomName].currentPage);
//         }
//     });

//     socket.on('lockQuiz', (roomName) => {
//         rooms[roomName].isAvailable = false;
//         io.to(roomName).emit('quizLocked', { message: "Thank you for joining the quiz! You will be redirected shortly.", image: 'thank-you.png' });
//     });

//     socket.on('uploadQuiz', (roomName, quizJson, timerPerQuestion) => {
//         if (rooms[roomName].hosts.includes(socket.id)) {
//             try {
//                 const quizData = JSON.parse(quizJson);
//                 rooms[roomName].quizQuestions = quizData.questions;
//                 rooms[roomName].votes = rooms[roomName].quizQuestions.map(question => Array(question.options.length).fill(0));
//                 rooms[roomName].timerPerQuestion = timerPerQuestion;
//                 io.to(roomName).emit('quizUploaded', rooms[roomName].quizQuestions.length);
//             } catch (err) {
//                 console.error('Invalid JSON format:', err);
//                 io.to(roomName).emit('uploadError', 'Invalid JSON format. Please check your file.');
//             }
//         } else {
//             io.to(socket.id).emit('uploadError', 'You are not authorized to upload a quiz.');
//         }
//     });

//     socket.on('sendEmoji', (roomName, emoji, position) => {
//         io.to(roomName).emit('receiveEmoji', emoji, position);
//     });

//     socket.on('startQuiz', (roomName) => {
//         if (rooms[roomName].hosts.includes(socket.id) && rooms[roomName].quizQuestions.length > 0) {
//             rooms[roomName].quizStarted = true;
//             rooms[roomName].currentQuestionIndex = 0;
//             io.to(roomName).emit('quizStarted', rooms[roomName].quizQuestions[rooms[roomName].currentQuestionIndex]);
//             startTimer(roomName, rooms[roomName].timerPerQuestion);
//         } else {
//             io.to(socket.id).emit('startError', 'You are not authorized to start the quiz or there are no questions.');
//         }
//     });

//     function startTimer(roomName, duration) {
//         let timeLeft = duration;
//         rooms[roomName].votingAllowed = true;
//         rooms[roomName].timerInterval = setInterval(() => {
//             if (timeLeft <= 0) {
//                 clearInterval(rooms[roomName].timerInterval);
//                 rooms[roomName].votingAllowed = false;
//                 io.to(roomName).emit('showPoll', rooms[roomName].votes[rooms[roomName].currentQuestionIndex]);
//                 io.to(roomName).emit('timerEnded');
//             } else {
//                 io.to(roomName).emit('updateTimer', timeLeft);
//                 timeLeft--;
//             }
//         }, 1000);
//     }

//     socket.on('endPoll', (roomName) => {
//     console.log(`endPoll triggered for room: ${roomName}`);
//     if (rooms[roomName]) {
//         if (rooms[roomName].timerInterval) {
//             clearInterval(rooms[roomName].timerInterval);
//         }
//         console.log(`Redirecting clients in room: ${roomName}`);
//         io.to(roomName).emit('redirect', { url: 'https://www.reactrajasthan.com' });
//         delete rooms[roomName];
//     } else {
//         console.log(`Room ${roomName} does not exist`);
//     }
// });


//     socket.on('vote', (roomName, option, timeTaken) => {
//         const currentQuestionIndex = rooms[roomName].currentQuestionIndex;
//         const optionIndex = option.charCodeAt(0) - 65; // Convert 'A', 'B', 'C', etc. to index
//         const player = rooms[roomName].players.find(p => p.id === socket.id);

//         if (!player) return;

//         const email = player.email;

//         if (rooms[roomName].quizStarted && rooms[roomName].votingAllowed && rooms[roomName].votes[currentQuestionIndex][optionIndex] !== undefined) {
//             rooms[roomName].votes[currentQuestionIndex][optionIndex]++;
//             const correctAnswer = rooms[roomName].quizQuestions[currentQuestionIndex].correctAnswer;
//             if (optionIndex === correctAnswer) {
//                 rooms[roomName].scores[email].correct++;
//                 rooms[roomName].scores[email].time += timeTaken;
//             }
//             io.to(roomName).emit('updateVotes', rooms[roomName].votes[currentQuestionIndex]);
//         }
//     });

//     socket.on('nextQuestion', (roomName) => {
//         if (rooms[roomName].hosts.includes(socket.id) && rooms[roomName].currentQuestionIndex < rooms[roomName].quizQuestions.length - 1) {
//             rooms[roomName].currentQuestionIndex++;
//             clearInterval(rooms[roomName].timerInterval); 
//             io.to(roomName).emit('nextQuestion', rooms[roomName].quizQuestions[rooms[roomName].currentQuestionIndex]);
//             startTimer(roomName, rooms[roomName].timerPerQuestion);
//         } else if (rooms[roomName].currentQuestionIndex === rooms[roomName].quizQuestions.length - 1) {
//             io.to(roomName).emit('quizEnded');
//         }
//     });

//     // Handle Page Navigation for PDF
//     socket.on('nextPage', (roomName) => {
//         if (rooms[roomName].pdfPath) {
//             rooms[roomName].currentPage++;
//             io.to(roomName).emit('pageChanged', rooms[roomName].currentPage);
//         }
//     });

//     socket.on('prevPage', (roomName) => {
//         if (rooms[roomName].currentPage > 1) {
//             rooms[roomName].currentPage--;
//             io.to(roomName).emit('pageChanged', rooms[roomName].currentPage);
//         }
//     });

//     socket.on('goToPage', (roomName, pageNumber) => {
//         if (rooms[roomName] && rooms[roomName].pdfPath) {
//             rooms[roomName].currentPage = pageNumber;
//             io.to(roomName).emit('pageChanged', rooms[roomName].currentPage);
//         }
//     });

//     // Chat message Event
//     socket.on('chat message', (roomName, name, picture, msg) => {
//         console.log('Message received from ' + socket.id + ' in room ' + roomName + ': ' + msg);
        
//         // Add message to the room's chat history
//         rooms[roomName].chatMessages.push({ id: socket.id, message: msg });

//         // Emit the chat message to the room
//         io.to(roomName).emit('chat message', { name: name, picture: picture, message: msg });
//     });

//     // Handle Disconnect
//     socket.on('disconnect', () => {
//         for (const roomName in rooms) {
//             const playerIndex = rooms[roomName].players.findIndex(p => p.id === socket.id);
//             if (playerIndex !== -1) {
//                 rooms[roomName].players.splice(playerIndex, 1);
//                 io.to(roomName).emit('updatePlayers', rooms[roomName].players);
//             }
//         }
//         console.log('A user disconnected:', socket.id);
//     });
// });

// const PORT = process.env.PORT || 3900;

// server.listen(PORT, () => {
//     console.log(`Server running on http://localhost:${PORT}`);
// });










