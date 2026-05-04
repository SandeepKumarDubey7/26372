/**
 * Vehicle Scheduling Microservice
 * Uses a 0/1 Knapsack approach to optimize mechanic hours vs task impact.
 */
const log = require('../logging_middleware/logger.js')

function solve(hrs, tasks) {
  let n = tasks.length
  let w = hrs

  let dp = Array(w + 1).fill(0)

  for (let i = 0; i < n; i++) {
    let t_hrs = tasks[i].Duration
    let val = tasks[i].Impact
    for (let j = w; j >= t_hrs; j--) {
      if (dp[j - t_hrs] + val > dp[j]) {
        dp[j] = dp[j - t_hrs] + val
      }
    }
  }
  return dp[w]
}

async function main() {
  log("backend", "info", "cron_job", "start vehicle scheduling")

  try {
    let url1 = "http://20.207.122.201/evaluation-service/depots"
    let url2 = "http://20.207.122.201/evaluation-service/vehicles"

    let headers = {}
    let token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJzYW5kZWVwZGsxODBAZ21haWwuY29tIiwiZXhwIjoxNzc3ODc5MDg3LCJpYXQiOjE3Nzc4NzgxODcsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiJhYjNjYjMxMS0wODc2LTRlZmYtYjlkYS04ZGE3YjUxZjRiNGEiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJzYW5kZWVwIGt1bWFyIGR1YmV5Iiwic3ViIjoiMTAxYjhhYTAtZTM1Yi00YTYzLWFjNmMtY2FkZmRjNDM2M2ZlIn0sImVtYWlsIjoic2FuZGVlcGRrMTgwQGdtYWlsLmNvbSIsIm5hbWUiOiJzYW5kZWVwIGt1bWFyIGR1YmV5Iiwicm9sbE5vIjoiMjYzNzIiLCJhY2Nlc3NDb2RlIjoidWtzZFdUIiwiY2xpZW50SUQiOiIxMDFiOGFhMC1lMzViLTRhNjMtYWM2Yy1jYWRmZGM0MzYzZmUiLCJjbGllbnRTZWNyZXQiOiJhY1hheWNNc1pEeFF2elN5In0.8vGZyn6meyIEliFuzyEg6wktkAVX5kE16bm5YsY-tUs"
    headers["Authorization"] = "Bearer " + token

    let r1 = await fetch(url1, { headers })
    let d1 = await r1.json()

    let r2 = await fetch(url2, { headers })
    let d2 = await r2.json()

    let depots = d1.depots || []
    let tasks = d2.vehicles || []


    if (depots.length === 0) {
      log("backend", "warn", "db", "using mock data for depots")
      depots = [
        { "ID": 1, "MechanicHours": 60 },
        { "ID": 2, "MechanicHours": 135 },
        { "ID": 3, "MechanicHours": 188 },
        { "ID": 4, "MechanicHours": 97 },
        { "ID": 5, "MechanicHours": 164 }
      ]
    }
    if (tasks.length === 0) {
      log("backend", "warn", "db", "using mock data for tasks")
      tasks = [
        { "TaskID": "264e", "Duration": 1, "Impact": 5 },
        { "TaskID": "73ce", "Duration": 6, "Impact": 2 },
        { "TaskID": "4b6e", "Duration": 1, "Impact": 3 },
        { "TaskID": "d637", "Duration": 5, "Impact": 5 },
        { "TaskID": "ec40", "Duration": 7, "Impact": 3 },
        { "TaskID": "fb1e", "Duration": 6, "Impact": 1 },
        { "TaskID": "72a9", "Duration": 5, "Impact": 9 },
        { "TaskID": "8a7f", "Duration": 6, "Impact": 10 }
      ]
    }

    for (let i = 0; i < depots.length; i++) {
      let d = depots[i]
      let max_val = solve(d.MechanicHours, tasks)
      log("backend", "info", "service", "depot " + d.ID + " max impact " + max_val)
      console.log("Depot " + d.ID + " -> Max Impact: " + max_val)
    }

  } catch (e) {
    log("backend", "error", "handler", "error " + e.message)
    console.log("error fetching data: " + e.message)
  }
}

main()
