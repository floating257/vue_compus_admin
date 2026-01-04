
function append(ele){
  const newNode = new Node(ele)

  if(!this.head){
    this.head = newNode
  } eles {
    let current = this.head
    while(current.next){
      current = current.next
    }
    current.next = newNode
  }

  this.size++
}