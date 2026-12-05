"""Reference calculations for the engineering notes. Python 3, standard library only."""
from itertools import permutations

def tour_cost(matrix, successor):
    return sum(matrix[i][j] for i, j in enumerate(successor))

def route_example():
    matrix = [[0]*5 for _ in range(5)]
    for i,j,c in [(0,1,4),(1,2,6),(0,2,5),(3,4,3),(3,1,2),(1,4,3),(2,3,7),(4,0,8)]:
        matrix[i][j] = c
    before = [1,2,3,4,0]
    after = [2,4,3,1,0]
    predecessor = [0]*5
    for i,j in enumerate(after):
        predecessor[j] = i
    assert predecessor == [4,3,0,2,1]
    assert tour_cost(matrix,before) == 28
    assert tour_cost(matrix,after) == 25
    print("route: 28 -> 25; delta = -3")

def solver_example():
    costs = ((2,4),(3,9))
    results = [(sum(costs[e][s] for s,e in enumerate(a)),a) for a in permutations(range(2))]
    assert min(results) == (7,(1,0))
    print("assignment:", sorted(results))

def memory_example():
    per_token = 2*32*8*128*2
    assert per_token == 131072
    assert per_token*32768 == 4*2**30
    offset = ((7*8+3)*128+5)*2
    assert offset == 15114
    print("cache: 4 GiB; offset:",offset)

def pdf_example():
    ranges = [(0,4000),(12000,8000)]
    end = 20000
    previous = 0
    for start,length in ranges:
        assert start >= previous and length >= 0 and start+length <= end
        previous = start+length
    assert sum(length for _,length in ranges) == 12000
    print("PDF: 12000 covered bytes; 4000 later bytes")

if __name__ == "__main__":
    route_example()
    solver_example()
    memory_example()
    pdf_example()
