import sys
import json
import random
import copy

class GeneticAlgorithmScheduler:
    def __init__(self, data):
        self.data = data
        self.days = int(data.get('days', 5))
        self.slots = int(data.get('slots_per_day', 6))
        self.divisions = data.get('divisions', [])
        self.rooms = data.get('rooms', [])
        
        # Flatten courses into individual sessions to schedule
        self.sessions = []
        self.session_id = 0
        
        # Build lookup for fixed lectures
        self.fixed_lectures = {}
        for fixed in data.get('fixed_lectures', []):
            key = f"{fixed['division']}-{fixed['subject']}-{fixed['type']}"
            self.fixed_lectures[key] = fixed

        for course in data.get('courses', []):
            for div in course.get('divisions', []):
                for _ in range(course.get('lectures_per_week', 1)):
                    fixed_key = f"{div}-{course['id']}-{course['type']}"
                    fixed_data = None
                    if fixed_key in self.fixed_lectures:
                        fixed_data = self.fixed_lectures[fixed_key]
                        
                    self.sessions.append({
                        'id': self.session_id,
                        'subject': course['id'],
                        'teacher': course['teacher'],
                        'division': div,
                        'type': course['type'],
                        'duration': course.get('duration', 1),
                        'fixed': fixed_data
                    })
                    self.session_id += 1

        self.pop_size = int(data.get('pop_size', 50))
        self.generations = int(data.get('generations', 100))
        self.mutation_rate = float(data.get('mutation_rate', 0.1))

    def create_individual(self):
        # individual is a list of dicts: { day, slot, room } for each session
        individual = []
        for session in self.sessions:
            if session['fixed']:
                individual.append({
                    'day': session['fixed']['day'],
                    'slot': session['fixed']['slot'],
                    'room': session['fixed']['room']
                })
                continue
                
            day = random.randint(0, self.days - 1)
            # Ensure lab fits within the day and doesn't start at 5 PM (Slot 8)
            # Max slot is (total slots - duration). If slots=8, dur=2, max_slot=6.
            # But the user specifically said "cannot start in Slot 8", which is redundant if dur=2.
            # However, if dur=1, it would still block index 7.
            limit = self.slots - session['duration']
            if session['type'] == 'lab':
                limit = min(limit, 6) # Specifically block index 7 (Slot 8)
            
            max_slot = max(0, limit)
            slot = random.randint(0, max_slot)
            
            # Select random room matching type (lecture or lab)
            valid_rooms = [r['id'] for r in self.rooms if r['type'] == session['type']]
            room = random.choice(valid_rooms) if valid_rooms else (self.rooms[0]['id'] if self.rooms else "R1")
            
            individual.append({
                'day': day,
                'slot': slot,
                'room': room
            })
        return individual

    def fitness(self, individual):
        score = 10000
        
        # Tracking to find overlaps
        # Structure: map[day][slot] -> list of scheduled items
        schedule = {}
        for i in range(self.days):
            schedule[i] = {s: [] for s in range(self.slots)}
            
        for idx, assignment in enumerate(individual):
            session = self.sessions[idx]
            d = assignment['day']
            s_start = assignment['slot']
            room = assignment['room']
            dur = session['duration']
            
            # Fixed lectures penalty if misplaced (shouldn't happen with proper init and mutation)
            if session['fixed']:
                if d != session['fixed']['day'] or s_start != session['fixed']['slot'] or room != session['fixed']['room']:
                    score -= 5000
                    
            # Out of bounds check
            if s_start + dur > self.slots:
                score -= 50000 # MASSIVE penalty for out of bounds
                dur = self.slots - s_start # Limit to bounds for checking
                
            for offset in range(dur):
                s = s_start + offset
                schedule[d][s].append({
                    'session': session,
                    'room': room
                })

            # Hard Constraint: Labs cannot start at 5 PM (Slot index 7 or higher)
            if session['type'] == 'lab' and s_start >= 7:
                score -= 5000

        # Track labs per day per division
        lab_day_counts = {}
        for idx, assignment in enumerate(individual):
            session = self.sessions[idx]
            if session['type'] == 'lab':
                key = (assignment['day'], session['division'])
                lab_day_counts[key] = lab_day_counts.get(key, 0) + 1
        
        for count in lab_day_counts.values():
            if count > 2:
                score -= 200 # Heavy penalty for > 2 labs per day

        # Calculate conflicts
        for d in range(self.days):
            for s in range(self.slots):
                items = schedule[d][s]
                
                teachers_in_slot = set()
                rooms_in_slot = set()
                divs_in_slot = set()
                
                for item in items:
                    teacher = item['session']['teacher']
                    room = item['room']
                    div = item['session']['division']
                    
                    if teacher in teachers_in_slot:
                        score -= 100000
                    teachers_in_slot.add(teacher)
                    
                    if room in rooms_in_slot:
                        score -= 100000
                    rooms_in_slot.add(room)
                    
                    if div in divs_in_slot:
                        score -= 100000
                    divs_in_slot.add(div)
                    
                    # Ensure room type matches required type
                    room_types = {r['id']: r['type'] for r in self.rooms}
                    if room_types.get(room) != item['session']['type']:
                        score -= 50
                        
        return score

    def crossover(self, parent1, parent2):
        cut = random.randint(1, len(self.sessions) - 2) if len(self.sessions) > 2 else 1
        child1 = parent1[:cut] + parent2[cut:]
        child2 = parent2[:cut] + parent1[cut:]
        return child1, child2

    def mutate(self, individual):
        for idx in range(len(individual)):
            if random.random() < self.mutation_rate:
                session = self.sessions[idx]
                if session['fixed']:
                    continue # Do not mutate fixed classes
                
                day = random.randint(0, self.days - 1)
                limit = self.slots - session['duration']
                if session['type'] == 'lab':
                    limit = min(limit, 6)
                
                max_slot = max(0, limit)
                slot = random.randint(0, max_slot)
                
                valid_rooms = [r['id'] for r in self.rooms if r['type'] == session['type']]
                room = random.choice(valid_rooms) if valid_rooms else individual[idx]['room']
                
                individual[idx] = {'day': day, 'slot': slot, 'room': room}

    def run(self):
        if not self.sessions:
            return []
            
        population = [self.create_individual() for _ in range(self.pop_size)]
        
        best_individual = None
        best_fitness = -float('inf')
        
        for generation in range(self.generations):
            # Evaluate fitness
            fitnesses = [(ind, self.fitness(ind)) for ind in population]
            fitnesses.sort(key=lambda x: x[1], reverse=True)
            
            if fitnesses[0][1] > best_fitness:
                best_fitness = fitnesses[0][1]
                best_individual = copy.deepcopy(fitnesses[0][0])
                
            if best_fitness == 10000:
                break # Perfect
                
            # Selection (Tournament)
            new_pop = []
            
            # Elitism
            new_pop.append(copy.deepcopy(best_individual))
            
            while len(new_pop) < self.pop_size:
                p1 = max(random.sample(fitnesses, 3), key=lambda x: x[1])[0]
                p2 = max(random.sample(fitnesses, 3), key=lambda x: x[1])[0]
                c1, c2 = self.crossover(p1, p2)
                self.mutate(c1)
                self.mutate(c2)
                new_pop.extend([c1, c2])
                
            population = new_pop[:self.pop_size]

        # Combine sessions with assignments for easiest output
        timetable_result = []
        for i, assignment in enumerate(best_individual):
            session = self.sessions[i]
            timetable_result.append({
                **session,
                **assignment
            })
            
        return timetable_result

if __name__ == "__main__":
    try:
        input_data = sys.stdin.read()
        data = json.loads(input_data)
        scheduler = GeneticAlgorithmScheduler(data)
        result = scheduler.run()
        print(json.dumps({"success": True, "timetable": result}))
    except Exception as e:
        print(json.dumps({"success": False, "error": str(e)}))
