/**
 * Priority Inbox Microservice
 * Sorts incoming notifications based on priority weights (Placement > Result > Event) and recency.
 */
const log = require('../logging_middleware/logger.js')

function get_weight(type) {
  if(type === "Placement") return 3
  if(type === "Result") return 2
  if(type === "Event") return 1
  return 0
}

async function main() {
  log("backend", "info", "cron_job", "start priority inbox")
  try {
    let url = "http://20.207.122.201/evaluation-service/notifications"
    
    let headers = {}
    let token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJzYW5kZWVwZGsxODBAZ21haWwuY29tIiwiZXhwIjoxNzc3ODc5MDg3LCJpYXQiOjE3Nzc4NzgxODcsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiJhYjNjYjMxMS0wODc2LTRlZmYtYjlkYS04ZGE3YjUxZjRiNGEiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJzYW5kZWVwIGt1bWFyIGR1YmV5Iiwic3ViIjoiMTAxYjhhYTAtZTM1Yi00YTYzLWFjNmMtY2FkZmRjNDM2M2ZlIn0sImVtYWlsIjoic2FuZGVlcGRrMTgwQGdtYWlsLmNvbSIsIm5hbWUiOiJzYW5kZWVwIGt1bWFyIGR1YmV5Iiwicm9sbE5vIjoiMjYzNzIiLCJhY2Nlc3NDb2RlIjoidWtzZFdUIiwiY2xpZW50SUQiOiIxMDFiOGFhMC1lMzViLTRhNjMtYWM2Yy1jYWRmZGM0MzYzZmUiLCJjbGllbnRTZWNyZXQiOiJhY1hheWNNc1pEeFF2elN5In0.8vGZyn6meyIEliFuzyEg6wktkAVX5kE16bm5YsY-tUs"
    headers["Authorization"] = "Bearer " + token
    
    let r = await fetch(url, {headers})
    let d = await r.json()
    let notifs = d.notifications || []
    
    if (notifs.length === 0) {
      log("backend", "warn", "db", "using mock data for notifications")
      notifs = [
        { "ID": "d146", "Type": "Result", "Message": "mid-sem", "Timestamp": "2026-04-22 17:51:30" },
        { "ID": "b283", "Type": "Placement", "Message": "CSX Corporation hiring", "Timestamp": "2026-04-22 17:51:18" },
        { "ID": "8158", "Type": "Event", "Message": "farewell", "Timestamp": "2026-04-22 17:51:06" },
        { "ID": "0005", "Type": "Result", "Message": "mid-sem", "Timestamp": "2026-04-22 17:50:54" },
        { "ID": "ea83", "Type": "Result", "Message": "project-review", "Timestamp": "2026-04-22 17:50:42" },
        { "ID": "8a74", "Type": "Placement", "Message": "AMD hiring", "Timestamp": "2026-04-22 17:49:42" }
      ]
    }
    
    notifs.sort((a, b) => {
      let w_a = get_weight(a.Type)
      let w_b = get_weight(b.Type)
      
      if(w_a !== w_b) {
        return w_b - w_a
      }
      
      let t_a = new Date(a.Timestamp).getTime()
      let t_b = new Date(b.Timestamp).getTime()
      
      return t_b - t_a
    })
    
    let top10 = notifs.slice(0, 10)
    
    console.log("Top Priority Notifications:")
    for(let i=0; i<top10.length; i++) {
      console.log((i+1) + ". " + top10[i].Type + " - " + top10[i].Message + " (" + top10[i].Timestamp + ")")
      log("backend", "info", "service", "top " + i + " is " + top10[i].ID)
    }
    
  } catch(e) {
    log("backend", "error", "handler", "error " + e.message)
    console.log("error fetching data")
  }
}

main()
