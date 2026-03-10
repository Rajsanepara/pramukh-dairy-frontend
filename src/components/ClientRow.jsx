import MilkButton from "./MilkButton"

export default function ClientRow({client,data,setData}){

  const savar = data[client._id]?.savar || 0
  const sanj = data[client._id]?.sanj || 0

  function update(type,value){

    setData({
      ...data,
      [client._id]:{
        ...data[client._id],
        [type]:value
      }
    })

  }

  return(

    <div style={{
      display:"flex",
      justifyContent:"space-between",
      border:"1px solid #ccc",
      padding:"10px",
      marginBottom:"10px"
    }}>

      <div style={{width:"120px"}}>
        {client.name}
      </div>

      <MilkButton
        value={savar}
        onChange={(v)=>update("savar",v)}
      />

      <MilkButton
        value={sanj}
        onChange={(v)=>update("sanj",v)}
      />

      <div>
        {savar + sanj}
      </div>

    </div>

  )

}