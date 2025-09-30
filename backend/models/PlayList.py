from .Node import Node

class PlayList:
    def __init__(self):
        self.head = None
        self.tail = None
        self.current = None

    def add_song_end(self, song):
        node = Node(song)
        if  self.head is None:
            self.head = node
            self.tail = node
            self.current = node
        else:
            node.prev = self.tail
            self.tail.next = node
            self.tail = node

    def add_song_start(self, song):
        node = Node(song)
        if  self.head is None:
            self.head = node
            self.tail = node
            self.current = node
        else:
            node.next = self.head
            self.head.prev = node
            self.head = node

    def next_song(self):
        if self.current and self.current.next:
            self.current = self.current.next
        return self.current.song if self.current else None

    def prev_song(self):
        if self.current and self.current.prev:
            self.current = self.current.prev
        return self.current.song if self.current else None

    def delete_current(self):
        if not self.current:
            return
        if self.current.prev:
            self.current.prev.next = self.current.next
        if self.current.next:
            self.current.next.prev = self.current.prev
        if self.current == self.head:
            self.head = self.current.next
        if self.current == self.tail:
            self.tail = self.current.prev
        self.current = self.current.next or self.current.prev

    def delete_song(self, song):
        """
        Elimina la primera aparición de una canción igual a 'song' de la lista.
        """
        node = self.head
        while node:
            if node.song == song:
                if node.prev:
                    node.prev.next = node.next
                if node.next:
                    node.next.prev = node.prev
                if node == self.head:
                    self.head = node.next
                if node == self.tail:
                    self.tail = node.prev
                if node == self.current:
                    self.current = node.next or node.prev
                break
            node = node.next
