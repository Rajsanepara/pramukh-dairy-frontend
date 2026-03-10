import {useEffect,useState} from "react"
import axios from "axios"
import ClientRow from "../components/ClientRow"

export default function Home(){

  const [clients,setClients] = useState([])
  const [data,setData] = useState({})

  useEffect(()=>{

    axios.get("http://localhost:5000/api/client/all")
    .then(res=>{
      setClients(res.data)
    })

  },[])

  const totalSavar = Object.values(data)
  .reduce((sum,v)=>sum+(v.savar || 0),0)

  const totalSanj = Object.values(data)
  .reduce((sum,v)=>sum+(v.sanj || 0),0)

  return(

    <div style={{padding:"20px"}}>

      <h1>પ્રમુખ ડેરી</h1>

      <div style={{
        display:"flex",
        justifyContent:"space-between",
        fontWeight:"bold",
        marginBottom:"10px"
      }}>

        <div>Client</div>
        <div>Savar</div>
        <div>Sanj</div>
        <div>Total</div>

      </div>

      {clients.map(client=>(
        <ClientRow
          key={client._id}
          client={client}
          data={data}
          setData={setData}
        />
      ))}

      <hr/>

      <h3>
        સવાર કુલ: {totalSavar} લીટર
      </h3>

      <h3>
        સાંજ કુલ: {totalSanj} લીટર
      </h3>

      <h2>
        આજનો કુલ: {totalSavar + totalSanj} લીટર
      </h2>

    </div>

  )

}