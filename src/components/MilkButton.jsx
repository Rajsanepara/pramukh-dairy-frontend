const values = [0,0.5,1,1.5,2,2.5,3,3.5,4,4.5,5]

export default function MilkButton({value,onChange}){

  const index = values.indexOf(value)

  function next(){
    const nextValue = values[(index + 1) % values.length]
    onChange(nextValue)
  }

  return(
    <button
      onClick={next}
      style={{
        padding:"10px",
        width:"60px",
        background:"#2563eb",
        color:"white",
        borderRadius:"10px",
        border:"none"
      }}
    >
      {value}
    </button>
  )
}