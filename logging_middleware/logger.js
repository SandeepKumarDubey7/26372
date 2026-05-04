/**
 * Custom Logging Middleware
 * This function sends log events to the centralized evaluation server.
 * 
 * @param {string} stack - The stack layer (e.g., "backend", "frontend").
 * @param {string} level - Log severity level ("info", "warn", "error", etc.).
 * @param {string} pkg - The package/module originating the log.
 * @param {string} message - Descriptive log message.
 */
async function Log(stack, level, pkg, message) {
    let url = "http://20.207.122.201/evaluation-service/logs";
    let token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJzYW5kZWVwZGsxODBAZ21haWwuY29tIiwiZXhwIjoxNzc3ODc5MDg3LCJpYXQiOjE3Nzc4NzgxODcsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiJhYjNjYjMxMS0wODc2LTRlZmYtYjlkYS04ZGE3YjUxZjRiNGEiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJzYW5kZWVwIGt1bWFyIGR1YmV5Iiwic3ViIjoiMTAxYjhhYTAtZTM1Yi00YTYzLWFjNmMtY2FkZmRjNDM2M2ZlIn0sImVtYWlsIjoic2FuZGVlcGRrMTgwQGdtYWlsLmNvbSIsIm5hbWUiOiJzYW5kZWVwIGt1bWFyIGR1YmV5Iiwicm9sbE5vIjoiMjYzNzIiLCJhY2Nlc3NDb2RlIjoidWtzZFdUIiwiY2xpZW50SUQiOiIxMDFiOGFhMC1lMzViLTRhNjMtYWM2Yy1jYWRmZGM0MzYzZmUiLCJjbGllbnRTZWNyZXQiOiJhY1hheWNNc1pEeFF2elN5In0.8vGZyn6meyIEliFuzyEg6wktkAVX5kE16bm5YsY-tUs";

    let bodyData = {
        "stack": stack,
        "level": level,
        "package": pkg,
        "message": message
    };

    try {
        await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(bodyData)
        });
    } catch(err) {
        // Fallback local logging in case of network issues
        const fs = require('fs');
        fs.appendFileSync("error.log", "Log API failed: " + err.message + "\n");
    }
}

module.exports = Log;
